import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import LessonComplete from '@site/src/components/Documents/LessonComplete';
import ReadingNotesLayer from '@site/src/components/ReadingNotes';

// cuối mỗi bài ở Góc Học Tập: footer gốc của docusaurus + khung "Đánh dấu đã hoàn thành" + lớp highlight/note cá nhân
// (trang đầu Góc Học Tập, id 'index', kg phải bài học nên kg có khung)
export default function FooterWrapper(props) {
  const { metadata } = useDoc();
  const isLesson = metadata.id !== 'index';
  return (
    <>
      <Footer {...props} />
      {isLesson && <LessonComplete lessonId={metadata.id} />}
      {isLesson && <ReadingNotesLayer targetId={`doc:${metadata.id}`} />}
    </>
  );
}
