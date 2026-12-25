import React from 'react';
import clsx from 'clsx';
import Content from '@theme-original/NotFound/Content';

// thêm class để custom.css ẩn được chữ Không tìm thấy trang lúc trang còn đang tải
export default function NotFoundContent(props) {
  return <Content {...props} className={clsx(props.className, 'notFoundContent')} />;
}
