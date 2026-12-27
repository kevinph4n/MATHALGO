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

// lưới thẻ bài viết, dùng ở trang Bài viết và trang bài đã thả sao
// link ở tiêu đề phủ lên cả thẻ, tên tác giả nằm trên lớp phủ đó nên vẫn bấm riêng được
// feature thì bài đầu tiên chiếm 2 cột
export default function ArticleList({ articles, feature = false }) {
  return (
    <ul className={styles.cardGrid}>
      {articles.map((article, index) => {
        const posted = formatPostedAt(article.created_at);
        const pinned = Boolean(article.is_pinned);
        const abstract = String(article.abstract ?? '').trim();
        return (
          <li key={article.id} className={clsx(styles.postCard, feature && index === 0 && styles.postCardFeature)}>
            <div className={styles.postTop}>
              <TopicBadge topic={article.topic} />
              {pinned && <PinIcon />}
              <time className={styles.postDate} dateTime={posted.iso}>
                {posted.date}
              </time>
            </div>
            <h2 className={styles.postTitle}>
              <Link to={articlePath(article.id)}>{article.title}</Link>
            </h2>
            {abstract && (
              <div className={styles.postAbstract}>
                <MathText text={abstract} sidenotes={false} xrefs={false} />
              </div>
            )}
            <div className={styles.postAuthor}>
              <Avatar src={article.author_avatar} name={article.author_name} size={28} />
              <AuthorName name={article.author_name} username={article.author_username} />
              {SHOW_VIEW_COUNT && <span className={styles.postDate}>{formatCount(article.view_count)} lượt xem</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
