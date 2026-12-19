import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { SHOW_VIEW_COUNT, formatCount } from '../../lib/articleFormat';
import Avatar from '../Profile/Avatar';
import { deadlineStatus, formatDeadline } from '../../lib/competitionFormat';
import AuthorName from '../Articles/AuthorName';
import { RowAbstract } from '../Articles/ArticleList';
import CategoryBadge from './CategoryBadge';
import articleStyles from '../Articles/styles.module.css';
import styles from './styles.module.css';

function PinIcon() {
  return (
    <svg
      className={articleStyles.pinIcon}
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

// deadline cell: date + open / closed / tba
function DeadlineMeta({ deadline }) {
  const status = deadlineStatus(deadline);
  const formatted = formatDeadline(deadline);

  if (status === 'tba') {
    return (
      <span className={articleStyles.rowMeta}>
        <span className={articleStyles.metaTime}>Chưa có</span>
        <span className={articleStyles.metaDate}>hạn chót</span>
      </span>
    );
  }

  return (
    <time className={articleStyles.rowMeta} dateTime={formatted.iso}>
      <span className={articleStyles.metaTime}>{formatted.date}</span>
      <span className={clsx(articleStyles.metaDate, status === 'closed' && styles.closed)}>
        {status === 'closed' ? 'đã đóng' : 'hạn chót'}
      </span>
    </time>
  );
}

// forum-style list, row -> /competitions/read?id=
export default function CompetitionList({ competitions }) {
  return (
    <ul className={articleStyles.list}>
      {competitions.map((competition) => {
        const pinned = Boolean(competition.is_pinned);
        const closed = deadlineStatus(competition.deadline) === 'closed';
        return (
          <li
            key={competition.id}
            className={clsx(articleStyles.item, pinned && articleStyles.itemPinned, closed && styles.itemClosed)}
          >
            <Link className={clsx(articleStyles.row, styles.row, !SHOW_VIEW_COUNT && styles.rowNoViews)} to={`/competitions/read?id=${competition.id}`}>
              <Avatar
                src={competition.author_avatar}
                name={competition.author_name}
                size={42}
                className={articleStyles.avatar}
              />

              <div className={articleStyles.rowMain}>
                <div className={articleStyles.rowTitleLine}>
                  <CategoryBadge category={competition.category} />
                  <span className={clsx(articleStyles.rowTitle, pinned && articleStyles.rowTitlePinned)}>
                    {competition.title}
                  </span>
                </div>
                <div className={articleStyles.rowAuthor}>
                  Đăng bởi{' '}
                  <AuthorName name={competition.author_name} username={competition.author_username} inLink />
                </div>
              </div>

              <span className={articleStyles.pinCell}>{pinned && <PinIcon />}</span>

              {SHOW_VIEW_COUNT && (
                <div className={articleStyles.rowViews}>
                  <span className={articleStyles.statLabel}>Lượt xem:</span>
                  <span className={articleStyles.statValue}>{formatCount(competition.view_count)}</span>
                </div>
              )}

              <DeadlineMeta deadline={competition.deadline} />
            </Link>
            {String(competition.description ?? '').trim() && <RowAbstract text={competition.description.trim()} />}
          </li>
        );
      })}
    </ul>
  );
}
