import React from 'react';
import Link from '@docusaurus/Link';
import useReviewer from './useReviewer';

// nút "Đã xoá" ở trang Bài viết: chỉ admin / reviewer thấy
export default function ReviewerArticleLinks() {
  const { isReviewer } = useReviewer();
  if (!isReviewer) return null;
  return (
    <Link className="button button--secondary button--outline" to="/articles/deleted">
      Đã xoá
    </Link>
  );
}
