import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { profilePath } from '../../lib/username';
import { TEAM_STATUS_LABELS, formatDeadline, mailtoLink } from '../../lib/teamRequests';
import Avatar from '../Profile/Avatar';
import styles from './styles.module.css';

// 1 bài tìm đồng đội, dùng chung cho danh sách công khai, hàng chờ duyệt và bài của tôi
export default function TeamRequestCard({ request, showStatus = false, signedIn = false, children }) {
  const deadline = formatDeadline(request.registration_deadline);
  return (
    <article className={styles.teamCard}>
      <div className={styles.teamTop}>
        {showStatus && (
          <span className={clsx(styles.teamStatus, styles[`teamStatus_${request.status}`])}>
            {TEAM_STATUS_LABELS[request.status] || request.status}
          </span>
        )}
        {deadline && <span className={styles.teamDeadline}>Hạn đăng ký {deadline}</span>}
        <span className={styles.teamSlots}>Cần {request.slots} người</span>
      </div>

      <h3 className={styles.teamTitle}>
        <a href={request.competition_link} target="_blank" rel="noopener noreferrer nofollow ugc">
          {request.competition_name}
        </a>
      </h3>
      <p className={styles.teamSummary}>{request.competition_summary}</p>

      <dl className={styles.teamFields}>
        <dt>Đồng đội cần tìm</dt>
        <dd>{request.teammates_wanted}</dd>
        <dt>Ý tưởng hiện tại</dt>
        <dd>{request.idea}</dd>
      </dl>

      {request.status === 'rejected' && request.review_note && (
        <p className={styles.teamNote}>
          <strong>Lý do chưa duyệt:</strong> {request.review_note}
        </p>
      )}

      <div className={styles.teamFoot}>
        <span className={styles.teamAuthor}>
          <Avatar src={request.author_avatar} name={request.author_name || request.author_username} size={24} />
          {request.author_username ? (
            <Link to={profilePath(request.author_username)}>{request.author_name || request.author_username}</Link>
          ) : (
            request.author_name
          )}
        </span>
        {request.contact_email && showStatus ? (
          <span className={styles.teamEmail}>Email liên hệ {request.contact_email}</span>
        ) : request.contact_email ? (
          <a className="button button--sm button--primary" href={mailtoLink(request.contact_email, request.competition_name)}>
            Gửi email ứng tuyển · {request.contact_email}
          </a>
        ) : (
          !signedIn && (
            <Link className="button button--sm button--secondary" to="/login?next=/projects">
              Đăng nhập để xem email liên hệ
            </Link>
          )
        )}
      </div>

      {children && <div className={styles.teamActions}>{children}</div>}
    </article>
  );
}
