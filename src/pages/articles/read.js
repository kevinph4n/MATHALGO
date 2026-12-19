import React from 'react';
import { useLocation } from '@docusaurus/router';
import { parseArticleLocation } from '../../lib/articleFormat';
import ArticleReaderPage from '../../components/Articles/ArticleReaderPage';

// link cũ: /articles/read?id=12 | /articles/read?id=12&v=1.0.0
// trên web thật vercel.json đã chuyển 301 sang /articles/12 | /articles/12/v/1.0.0 trước khi tới đây;
// trang này còn lại cho máy dev (npm start kg đọc vercel.json) và cho chắc
export default function ArticleRead() {
  const { pathname, search } = useLocation();
  const { id, version } = parseArticleLocation(pathname, search);
  return <ArticleReaderPage key={`${id}@${version}`} id={id} version={version} />;
}
