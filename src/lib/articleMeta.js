// Meta trong <head> của trang bài (dùng ở src/components/Articles/ArticleHead.js)
// Mục đích: Google tìm ra đúng từng bài, Facebook / Zalo hiện đúng tên + tóm tắt khi share link.
// Giải thích: notes/ARTICLES_STATIC.md
import { articlePath } from './articleFormat';

export const SITE_URL = 'https://www.mathalgo.com';
export const PUBLISHER = 'MathAlgo';

// markdown + latex -> chữ thường (meta description, og:description). Cắt ở `max` ký tự, kg cắt giữa từ.
export function plainText(text, max = 300) {
  let s = String(text ?? '')
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\[\^[^\]\n]+\]/g, '')
    .replace(/\[([^\]\n]+)\]\([^)\n]+\)/g, '$1')
    .replace(/\*\*|\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > max) {
    s = s.slice(0, max);
    const cut = s.lastIndexOf(' ');
    s = `${cut > max * 0.6 ? s.slice(0, cut) : s}…`;
  }
  return s;
}

// ngày đăng lần đầu (bản cũ nhất) + ngày của bản đang xem
export function versionDates(info, viewing, fallback) {
  const versions = (info && info.versions) || [];
  const times = versions
    .map((v) => v.published_at)
    .filter(Boolean)
    .sort();
  const first = times[0] || fallback || '';
  const row = versions.find((v) => v.version === viewing);
  return { first, current: (row && row.published_at) || first };
}

// -> { url, description, jsonLd: string }
// version: '' = trang bản mới nhất (/articles/12), '1.0.0' = trang 1 bản (/articles/12/v/1.0.0)
export function buildArticleMeta({ article, info, version }) {
  const latest = (info && info.latest) || '';
  const viewing = version || latest;
  const url = SITE_URL + articlePath(article.id, version);
  const { first, current } = versionDates(info, viewing, article.created_at);
  const description = plainText(article.abstract);
  const authorName = String(article.author_name ?? '').trim();

  // schema.org: Google hiểu đây là 1 bài viết, ai viết, ngày nào (kết quả tìm kiếm đẹp hơn)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    url,
    inLanguage: 'vi',
    datePublished: first || undefined,
    dateModified: current || undefined,
    author: authorName
      ? {
          '@type': 'Person',
          name: authorName,
          url: article.author_username ? `${SITE_URL}/${article.author_username}` : undefined,
        }
      : undefined,
    publisher: { '@type': 'Organization', name: PUBLISHER, url: SITE_URL },
    description: description || undefined,
    version: viewing || undefined,
  };
  // '<' -> <: chữ trong bài kg đóng được thẻ <script> (vd tiêu đề có "</script>")
  const jsonLd = JSON.stringify(ld).replace(/</g, '\\u003c');

  return { url, description, jsonLd };
}
