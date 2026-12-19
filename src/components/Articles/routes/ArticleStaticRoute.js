import React from 'react';
import ArticleReaderPage from '../ArticleReaderPage';

// trang tĩnh 1 bài (route do plugins/articles-static thêm lúc build)
// page = { article, info, viewing, version } (xem pageData trong plugins/articles-static/index.js)
// key: chuyển từ bài này sang bài khác (cùng component) thì làm mới hẳn, kg giữ state của bài cũ
export default function ArticleStaticRoute({ page }) {
  const id = String(page.article.id);
  return <ArticleReaderPage key={`${id}@${page.version}`} id={id} version={page.version} initial={page} />;
}
