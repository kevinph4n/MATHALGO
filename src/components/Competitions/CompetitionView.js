import React from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { SHOW_VIEW_COUNT, formatCount, formatPostedAt } from '../../lib/articleFormat';
import { deadlineStatus, formatDeadline, safeHttpsUrl, safeImagePaths } from '../../lib/competitionFormat';
import ArticleBody from '../Articles/ArticleBody';
import MathText from '../Articles/MathText';
import AuthorName from '../Articles/AuthorName';
import CategoryBadge from './CategoryBadge';
import OrganizerLogo from './OrganizerLogo';
import articleStyles from '../Articles/styles.module.css';
import styles from './styles.module.css';

const STATUS_LABELS = { open: 'còn hạn', closed: 'đã đóng', tba: 'chưa có hạn' };

function Poster({ path, alt }) {
  const src = useBaseUrl(path);
  return <img className={styles.poster} src={src} alt={alt} loading="lazy" />;
}

function Fact({ label, children }) {
  if (!children) return null;
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

// full competition: category, title, info bar, mô tả, posters, facts, challenge, register
// trình bày giống trang đọc bài viết (kg khung, cột chữ giữa); before: link quay lại
export default function CompetitionView({ competition, before = null }) {
  const posted = formatPostedAt(competition.created_at);
  const status = deadlineStatus(competition.deadline);
  const deadline = formatDeadline(competition.deadline);
  const registerUrl = safeHttpsUrl(competition.register_url);
  const images = safeImagePaths(competition.images);

  const description = String(competition.description ?? '').trim();

  return (
    <div className={articleStyles.reader}>
    <article className={articleStyles.readerMain}>
      {before}
      <div className={styles.viewHead}>
        <OrganizerLogo competition={competition} />
        <div>
          <CategoryBadge category={competition.category} />
          {competition.organizer && <p className={styles.organizer}>{competition.organizer}</p>}
        </div>
      </div>
      <h1 className={articleStyles.articleTitle}>{competition.title}</h1>

      <div className={articleStyles.infoBar}>
        <span>
          Đăng bởi <AuthorName name={competition.author_name} username={competition.author_username} />
        </span>
        {SHOW_VIEW_COUNT && (
          <span className={articleStyles.infoViews}>
            Lượt xem: <strong>{formatCount(competition.view_count)}</strong>
          </span>
        )}
        <time className={articleStyles.infoTime} dateTime={posted.iso}>
          <strong>{posted.time} (GMT+7)</strong>
          {' · '}
          {posted.longDate}
        </time>
      </div>

      {description && (
        <section className={articleStyles.abstract} aria-label="Giới thiệu">
          <div className={articleStyles.abstractLabel}>Giới thiệu</div>
          <p>
            <MathText text={description} sidenotes={false} />
          </p>
        </section>
      )}

      {images.length > 0 && (
        <div className={styles.posters}>
          {images.map((path, index) => (
            <Poster key={path} path={path} alt={index === 0 ? competition.title : ''} />
          ))}
        </div>
      )}

      <dl className={styles.facts}>
        <Fact label="Ngày diễn ra">{competition.event_date}</Fact>
        <Fact label="Hạn đăng ký">
          {deadline && (
            <>
              {deadline.time} (GMT+7) · {deadline.longDate}
              <span className={clsx(styles.status, styles[`status_${status}`])}>{STATUS_LABELS[status] || status}</span>
            </>
          )}
        </Fact>
        <Fact label="Địa điểm">{competition.location}</Fact>
        <Fact label="Số người/đội">{competition.team_size}</Fact>
        <Fact label="Chủ đề">{competition.topic}</Fact>
      </dl>

      {competition.content && competition.content.trim() && <ArticleBody content={competition.content} imageFolder={`competitions/${competition.id}`} />}

      {registerUrl && (
        <div className={styles.actions}>
          <a
            className={clsx('button button--lg', status === 'closed' ? 'button--secondary' : 'button--primary')}
            href={registerUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            {status === 'closed' ? 'Trang sự kiện' : 'Đăng ký'}
          </a>
        </div>
      )}
    </article>
    </div>
  );
}
