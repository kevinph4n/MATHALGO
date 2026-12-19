'use strict';

// Plugin Docusaurus: sinh TRANG TĨNH cho mọi bài đã đăng (xem notes/ARTICLES_STATIC.md)
//
//   /articles                 danh sách (có sẵn link trong HTML, JS tải lại số liệu mới sau)
//   /articles/archive         lưu trữ theo tháng
//   /articles/12              bài 12, bản mới nhất
//   /articles/12/v/1.0.0      bài 12, đúng bản 1.0.0 (để trích dẫn)
//
// Vì sao: trước đây trang bài chỉ có chữ "Đang tải bài viết..." trong HTML, nội dung do JS tải sau
// -> Google, Facebook / Zalo (share link) đọc HTML thì kg thấy gì. Giờ nội dung + meta nằm sẵn trong HTML lúc build.
//
// Bài chưa có trang tĩnh (đăng sau lần build gần nhất, bài nháp, bài đã rút) vẫn mở được:
// vercel.json chuyển /articles/<id> về 404.html, src/theme/NotFound nhận ra đường dẫn và tải bài bằng JS.

const fs = require('fs');
const path = require('path');
const { fetchPublishedArticles } = require('./fetchArticles');

const COMPONENTS = {
  article: '@site/src/components/Articles/routes/ArticleStaticRoute',
  index: '@site/src/components/Articles/routes/ArticleIndexRoute',
  archive: '@site/src/components/Articles/routes/ArticleArchiveRoute',
};

// các cột của 1 phiên bản (giống src/components/Articles/ArticleReaderPage.js khi mở bản cũ)
const VERSION_FIELDS = [
  'title',
  'topic',
  'author_name',
  'abstract',
  'content',
  'ai_use',
  'ai_detail',
  'tools_detail',
  'contribution',
];

// lúc build trên Vercel / CI mà thiếu dữ liệu: DỪNG build (kg đăng 1 bản web mất hết trang bài)
const STRICT = Boolean(process.env.VERCEL || process.env.CI);

function firstPublishedAt(article) {
  const times = ((article.info && article.info.versions) || [])
    .map((v) => v.published_at)
    .filter(Boolean)
    .sort();
  return times[0] || article.created_at || null;
}

// dữ liệu cho 1 trang: bản mới nhất (version '') hoặc 1 bản cụ thể
function pageData(article, version) {
  const { info, versions, ...row } = article;
  let current = row;
  if (version && info && version !== info.latest) {
    const old = versions[version];
    current = { ...row };
    for (const field of VERSION_FIELDS) current[field] = old[field];
  }
  return {
    version: version || '',
    viewing: version || (info && info.latest) || null,
    info,
    article: current,
  };
}

function summary(article) {
  return {
    id: article.id,
    title: article.title,
    author_name: article.author_name,
    author_username: article.author_username,
    author_avatar: article.author_avatar,
    topic: article.topic,
    is_pinned: article.is_pinned,
    view_count: article.view_count,
    abstract: article.abstract,
    created_at: article.created_at,
    first_published_at: firstPublishedAt(article),
  };
}

module.exports = function articlesStaticPlugin(context) {
  return {
    name: 'articles-static',

    async loadContent() {
      // chỉ để test ở máy (kg có mạng / kg có .env): ARTICLES_STATIC_FIXTURE=duong/dan/file.json
      const fixture = process.env.ARTICLES_STATIC_FIXTURE;
      if (fixture) {
        if (STRICT) throw new Error('[articles-static] ARTICLES_STATIC_FIXTURE không được dùng khi build thật');
        const articles = JSON.parse(fs.readFileSync(path.resolve(context.siteDir, fixture), 'utf8'));
        console.warn(`[articles-static] đang dùng dữ liệu thử ${fixture} (${articles.length} bài)`);
        return { source: 'fixture', articles };
      }

      const { supabaseUrl, supabaseAnonKey } = context.siteConfig.customFields || {};
      if (!supabaseUrl || !supabaseAnonKey) {
        if (STRICT) {
          throw new Error('[articles-static] thiếu REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY lúc build');
        }
        console.warn('[articles-static] không có Supabase URL / anon key: bỏ qua trang tĩnh bài viết (máy dev).');
        return { source: 'none', articles: [] };
      }

      try {
        const articles = await fetchPublishedArticles({ url: supabaseUrl, key: supabaseAnonKey });
        console.log(`[articles-static] ${articles.length} bài đã đăng -> trang tĩnh`);
        return { source: 'supabase', articles };
      } catch (error) {
        if (STRICT) {
          throw new Error(`[articles-static] không tải được bài viết, dừng build: ${error.message}`);
        }
        console.warn(`[articles-static] không tải được bài viết (máy dev, bỏ qua): ${error.message}`);
        return { source: 'none', articles: [] };
      }
    },

    async contentLoaded({ content, actions }) {
      const { createData, addRoute } = actions;
      const articles = (content && content.articles) || [];

      const listPath = await createData(
        'list.json',
        JSON.stringify({ source: content ? content.source : 'none', articles: articles.map(summary) }),
      );
      addRoute({ path: '/articles', exact: true, component: COMPONENTS.index, modules: { list: listPath } });
      addRoute({ path: '/articles/archive', exact: true, component: COMPONENTS.archive, modules: { list: listPath } });

      for (const article of articles) {
        const versionList = ((article.info && article.info.versions) || [])
          .map((v) => v.version)
          .filter((v) => v === article.info.latest || article.versions[v]);
        // '' = bản mới nhất ở /articles/<id>
        for (const version of ['', ...versionList]) {
          const route = version ? `/articles/${article.id}/v/${version}` : `/articles/${article.id}`;
          const dataPath = await createData(
            `article-${article.id}${version ? `-v${version}` : ''}.json`,
            JSON.stringify(pageData(article, version)),
          );
          addRoute({ path: route, exact: true, component: COMPONENTS.article, modules: { page: dataPath } });
        }
      }
    },
  };
};

module.exports.pageData = pageData;
module.exports.firstPublishedAt = firstPublishedAt;
