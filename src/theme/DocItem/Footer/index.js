import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import LessonComplete from '@site/src/components/Documents/LessonComplete';

// cuối mỗi bài ở Góc Học Tập: footer gốc của docusaurus + khung "Đánh dấu đã hoàn thành"
// (trang đầu Góc Học Tập, id 'index', kg phải bài học nên kg có khung)
export default function FooterWrapper(props) {
  const { metadata } = useDoc();
  return (
    <>
      <Footer {...props} />
      {metadata.id !== 'index' && <LessonComplete lessonId={metadata.id} />}
    </>
  );
}
