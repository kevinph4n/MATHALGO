import React, { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { articlePath, formatCount, formatPostedAt, SHOW_VIEW_COUNT } from '../../lib/articleFormat';
import Avatar from '../Profile/Avatar';
import TopicBadge from './TopicBadge';
import AuthorName from './AuthorName';
import MathText from './MathText';
import styles from './styles.module.css';

function PinIcon() {
  return (
    <svg
      className={styles.pinIcon}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      role="img"
      aria-label="Bài ghim"
      fill="currentColor"
    >
      <path d="M16 3H8v2h1v6l-2 3v2h4.5v5l.5 1 .5-1v-5H17v-2l-2-3V5h1z" />
    </svg>
  );
}

// tóm tắt: hiện 3 dòng, dài hơn thì có nút Xem thêm / Thu gọn
export function RowAbstract({ text }) {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const textRef = useRef(null);

  // chỉ hiện nút khi chữ thật sự dài hơn 3 dòng (đo lại khi đổi cỡ màn hình)
  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return undefined;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [text, expanded]);

  return (
    <div className={styles.rowAbstract}>
      <p ref={textRef} className={clsx(styles.rowAbstractText, !expanded && styles.rowAbstractClamped)}>
        <MathText text={text} sidenotes={false} />
      </p>
      {(overflows || expanded) && (
        <button type="button" className={styles.moreButton} aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
    </div>
  );
}

// forum-style list, row -> /articles/<id>
export default function ArticleList({ articles }) {
  return (
    <ul className={styles.list}>
      {articles.map((article) => {
        const posted = formatPostedAt(article.created_at);
        const pinned = Boolean(article.is_pinned);
        return (
          <li key={article.id} className={clsx(styles.item, pinned && styles.itemPinned)}>
            <Link className={clsx(styles.row, !SHOW_VIEW_COUNT && styles.rowNoViews)} to={articlePath(article.id)}>
              <Avatar src={article.author_avatar} name={article.author_name} size={42} className={styles.avatar} />

              <div className={styles.rowMain}>
                <div className={styles.rowTitleLine}>
                  <TopicBadge topic={article.topic} />
                  <span className={clsx(styles.rowTitle, pinned && styles.rowTitlePinned)}>
                    {article.title}
                  </span>
                </div>
                <div className={styles.rowAuthor}>
                  Đăng bởi{' '}
                  <AuthorName name={article.author_name} username={article.author_username} inLink />
                </div>
              </div>

              <span className={styles.pinCell}>{pinned && <PinIcon />}</span>

              {SHOW_VIEW_COUNT && (
                <div className={styles.rowViews}>
                  <span className={styles.statLabel}>Lượt xem:</span>
                  <span className={styles.statValue}>{formatCount(article.view_count)}</span>
                </div>
              )}

              <time className={styles.rowMeta} dateTime={posted.iso}>
                <span className={styles.metaTime}>
                  {posted.time}
                  <span className={styles.metaZone}>GMT+7</span>
                </span>
                <span className={styles.metaDate}>{posted.date}</span>
              </time>
            </Link>
            {String(article.abstract ?? '').trim() && <RowAbstract text={article.abstract.trim()} />}
          </li>
        );
      })}
    </ul>
  );
}
