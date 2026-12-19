import React from 'react';
import PageTransition from '@site/src/components/PageTransition';
import { LessonProgressProvider } from '@site/src/lib/lessonProgress';

// wraps the whole app (never unmounts): page transition cover + tiến độ học Góc Học Tập
export default function Root({ children }) {
  return (
    <LessonProgressProvider>
      {children}
      <PageTransition />
    </LessonProgressProvider>
  );
}
