import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { findFirstSidebarItemLink, useDocById } from '@docusaurus/plugin-content-docs/client';
import { useLessonProgress } from '@site/src/lib/lessonProgress';
import { RowAbstract } from '@site/src/components/Articles/ArticleList';
import articleStyles from '@site/src/components/Articles/styles.module.css';
import styles from '@site/src/components/Documents/styles.module.css';

function countDocs(items) {
  return (items || []).reduce(
    (sum, item) => sum + (item.type === 'category' ? countDocs(item.items) : item.type === 'link' ? 1 : 0),
    0,
  );
}

// id các bài nằm trong 1 thư mục (cả thư mục con), để đếm số bài đã hoàn thành
function docIds(items) {
  return (items || []).flatMap((item) =>
    item.type === 'category' ? docIds(item.items) : item.type === 'link' && item.docId ? [item.docId] : [],
  );
}

// 1 dòng trong danh sách bài (giống 1 dòng Bài viết): số thứ tự | tiêu đề | số bài (thư mục con)
// mô tả bên dưới: 3 dòng + "Xem thêm", nhiều dòng + link được (front matter description / customProps.description)
export default function DocCard({ item, index }) {
  const isCategory = item.type === 'category';
  const doc = useDocById(!isCategory ? item.docId ?? undefined : undefined);
  const href = isCategory ? findFirstSidebarItemLink(item) : item.href;
  if (!href) return null;

  // "01 - Introduction" -> title "Introduction"
  const match = /^(\d{1,3})\s*[-.:]\s*(.+)$/.exec(item.label || '');
  // đang ở trong trang của khóa rồi nên bỏ phần (Lập Trình C) ở đầu cho gọn
  const title = (match ? match[2] : item.label).replace(/^\([^)]*\)\s*/, '');
  const badge = typeof index === 'number' ? String(index + 1).padStart(2, '0') : match ? match[1] : '•';
  const description = String(
    (isCategory ? item.customProps?.description : item.description ?? doc?.description) ?? '',
  ).trim();
  const count = isCategory ? countDocs(item.items) : null;

  // tiến độ học (src/lib/lessonProgress.js): bài đã xong hiện "Đã hoàn thành", thư mục hiện "x/y bài"
  const progress = useLessonProgress();
  const ready = Boolean(progress?.loaded);
  const done = ready && !isCategory && progress.isDone(item.docId);
  const doneInFolder = ready && isCategory ? docIds(item.items).filter((id) => progress.isDone(id)).length : 0;

  return (
    <>
      <Link to={href} className={styles.docRow}>
        <span className={clsx(styles.docIndex, done && styles.docIndexDone)} aria-hidden="true">
          {done ? '✓' : badge}
        </span>
        <span className={articleStyles.rowTitle} title={title}>
          {title}
        </span>
        {count !== null && (
          <span className={styles.docCount}>{doneInFolder > 0 ? `${doneInFolder}/${count} bài` : `${count} bài`}</span>
        )}
        {done && <span className={styles.docDone}>Đã hoàn thành</span>}
      </Link>
      {description && <RowAbstract text={description} />}
    </>
  );
}
