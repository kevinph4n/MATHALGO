'use strict';

// Lúc build: tải các bài ĐÃ ĐĂNG từ Supabase để sinh trang tĩnh (xem notes/ARTICLES_STATIC.md).
//
// An toàn dữ liệu:
// - chỉ dùng anon key (key công khai, có sẵn trong JS của web). RLS của bảng articles chỉ cho anon thấy
//   status = 'published' -> bài nháp / bài đang chờ duyệt / bài bị trả về KHÔNG BAO GIỜ lọt vào đây
// - chỉ có GET / gọi hàm đọc (get_*): kg insert / update / delete -> build kg thể làm hỏng hay mất bài nào
//
// Kg dùng @supabase/supabase-js ở đây: chỉ cần vài request REST, fetch có sẵn trong Node >= 18.

const ARTICLE_COLUMNS = [
  'id',
  'title',
  'author_name',
  'topic',
  'is_pinned',
  'view_count',
  'abstract',
  'content',
  'created_at',
  'status',
  'ai_use',
  'ai_detail',
  'tools_detail',
  'contribution',
].join(',');

const PAGE_SIZE = 1000; // PostgREST trả tối đa 1000 dòng / lần -> đọc từng trang
const CONCURRENCY = 4; // số bài tải song song (kg dội Supabase)
const RETRIES = 3; // lỗi mạng / 5xx: thử lại 3 lần, cách 1s, 2s

class FatalRequestError extends Error {}

async function request(fetchImpl, url, init, label) {
  let lastError;
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    try {
      const response = await fetchImpl(url, init);
      const text = await response.text();
      if (!response.ok) {
        const message = `${label}: HTTP ${response.status} ${text.slice(0, 200)}`;
        // 4xx (trừ 429): sai key / sai tên hàm -> thử lại vô ích
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new FatalRequestError(message);
        }
        throw new Error(message);
      }
      return text ? JSON.parse(text) : null;
    } catch (error) {
      lastError = error;
      if (error instanceof FatalRequestError || attempt === RETRIES) break;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
  throw lastError;
}

// chạy fn cho từng phần tử, tối đa `limit` cái cùng lúc, giữ thứ tự kết quả
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// -> [{ ...cột của articles, author_username, author_avatar, collaborators, info, versions }]
//    info: kết quả get_article_versions (latest, versions[], retracted...)
//    versions: { '1.0.0': nội dung bản cũ (get_article_version) } cho mọi bản KHÁC bản mới nhất
async function fetchPublishedArticles({ url, key, fetchImpl = globalThis.fetch }) {
  if (typeof fetchImpl !== 'function') throw new Error('articles-static: cần Node >= 18 (fetch)');
  const base = String(url).replace(/\/+$/, '');
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const get = (pathAndQuery, label) => request(fetchImpl, `${base}/rest/v1/${pathAndQuery}`, { headers }, label);
  const rpc = (name, body) =>
    request(fetchImpl, `${base}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(body) }, name);

  // 1) bài đã đăng
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await get(
      `articles?select=${ARTICLE_COLUMNS}&status=eq.published&order=id.asc&limit=${PAGE_SIZE}&offset=${offset}`,
      'articles',
    );
    if (!Array.isArray(page)) throw new Error('articles: kết quả không phải danh sách');
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  // 2) username + avatar tác giả (kg bắt buộc: lỗi thì trang vẫn có tên tác giả, chỉ thiếu link hồ sơ)
  const authors = new Map();
  if (rows.length > 0) {
    try {
      const data = await rpc('get_article_authors', { p_ids: rows.map((row) => row.id) });
      for (const row of Array.isArray(data) ? data : []) authors.set(String(row.id), row);
    } catch (error) {
      console.warn(`[articles-static] không lấy được username tác giả: ${error.message}`);
    }
  }

  // 3) phiên bản của từng bài + nội dung các bản cũ (bất biến)
  const articles = await mapLimit(rows, CONCURRENCY, async (row) => {
    const info = await rpc('get_article_versions', { p_article_id: row.id });
    // vừa bị rút giữa 2 lần gọi: bỏ qua (trang tải bằng JS sẽ hiện "đã rút")
    if (!info || info.retracted) return null;
    const versions = {};
    for (const v of Array.isArray(info.versions) ? info.versions : []) {
      if (v.version === info.latest) continue;
      const data = await rpc('get_article_version', { p_article_id: row.id, p_version: v.version });
      if (data) versions[v.version] = data;
    }
    const author = authors.get(String(row.id));
    return {
      ...row,
      author_username: (author && author.username) || null,
      author_avatar: (author && author.avatar_url) || null,
      collaborators: (author && Array.isArray(author.collaborators) && author.collaborators) || [],
      info,
      versions,
    };
  });

  return articles.filter(Boolean);
}

module.exports = { fetchPublishedArticles };
