import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

// bỏ phần (Lập Trình C) ở đầu tên bài cho gọn, vì đang ở trong khóa đó rồi
const short = (title) => title.replace(/^\([^)]*\)\s*/, '');

// cuối mỗi bài, bài trước, mục lục của phần đó, bài tiếp theo
export default function DocPaginator({ className, previous, next, parent }) {
  if (!previous && !next && !parent) return null;

  return (
    <nav className={clsx(styles.nav, className)} aria-label="Chuyển bài">
      {previous ? (
        <Link className={clsx(styles.card, styles.prev)} to={previous.permalink}>
          <span className={styles.sub}>← Bài trước</span>
          <span className={styles.title}>{short(previous.title)}</span>
        </Link>
      ) : (
        <span className={styles.prev} />
      )}

      {parent && (
        <Link className={clsx(styles.card, styles.toc)} to={parent.permalink}>
          <span className={styles.sub}>Mục lục</span>
          <span className={styles.title}>{parent.title}</span>
        </Link>
      )}

      {next ? (
        <Link className={clsx(styles.card, styles.next)} to={next.permalink}>
          <span className={styles.sub}>Bài tiếp theo →</span>
          <span className={styles.title}>{short(next.title)}</span>
        </Link>
      ) : (
        <span className={styles.next} />
      )}
    </nav>
  );
}
