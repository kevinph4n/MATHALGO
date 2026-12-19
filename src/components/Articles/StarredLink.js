import React from 'react';
import Link from '@docusaurus/Link';
import useAuthSession from '../Auth/useAuthSession';

// ngôi sao vàng bo góc vẽ bằng svg (kg dùng emoji: máy nào cũng giống nhau, thẳng hàng với chữ)
function StarMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.05em"
      height="1.05em"
      aria-hidden="true"
      style={{ marginRight: '0.4em', verticalAlign: '-0.15em', flex: 'none' }}>
      <path
        d="M12 2.8l2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.1l-5.62 2.96 1.07-6.27L2.9 9.4l6.3-.9L12 2.8z"
        fill="#f5cf62"
        stroke="#f5cf62"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// nút "Đã thả sao" ở trang Bài viết: chỉ hiện khi đã đăng nhập
export default function StarredLink() {
  const { session } = useAuthSession();
  if (!session) return null;
  return (
    <Link className="button button--secondary button--outline" to="/articles/starred">
      <StarMark />
      Đã thả sao
    </Link>
  );
}
