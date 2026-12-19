import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { BUMP_LABELS, compareVersions } from '../../lib/articleWorkflow';
import AuthorName from './AuthorName';
import styles from './styles.module.css';

const SITE = 'https://www.mathalgo.com';

// "Bạn đang xem v1.0.0, đã có v1.1.0" (vàng) / có bản MAJOR sau đó: sửa lỗi nội dung (đỏ)
export function VersionBanner({ articleId, viewing, latest, versions }) {
  if (!viewing || !latest || viewing === latest) return null;
  const newer = (versions || []).filter((v) => compareVersions(v.version, viewing) > 0);
  const majors = newer.filter((v) => v.bump === 'major');
  return (
    <div className={clsx(styles.versionBanner, majors.length > 0 && styles.versionBannerDanger)} role="note">
      Bạn đang xem <strong>v{viewing}</strong>.{' '}
      {majors.length > 0 ? (
        <>
          Bản này đã có <strong>bản sửa lỗi nội dung</strong> ({majors.map((v) => `v${v.version}: ${v.changelog}`).join('; ')}).
        </>
      ) : (
        'Đã có bản mới hơn.'
      )}{' '}
      <Link to={articlePath(articleId)}>Đọc bản mới nhất v{latest}</Link>
    </div>
  );
}

// lịch sử phiên bản cuối bài: số bản, loại sửa, ngày, changelog, hash (ai cũng tự kiểm được)
// links = false: bài đã rút (chỉ còn danh sách, kg mở được nội dung)
export default function VersionHistory({ articleId, versions, viewing, latest, links = true }) {
  if (!versions || versions.length === 0) return null;
  // link trích dẫn: luôn trỏ đúng 1 bản (bất biến)
  const citeUrl = viewing ? `${SITE}${articlePath(articleId, viewing)}` : '';

  return (
    <section className={styles.versions} aria-label="Lịch sử phiên bản">
      <h2 className={styles.versionsTitle}>Lịch sử phiên bản</h2>
      <ol className={styles.versionList}>
        {versions.map((v) => {
          const at = formatPostedAt(v.published_at);
          const current = v.version === viewing;
          const to = v.version === latest ? articlePath(articleId) : articlePath(articleId, v.version);
          const reviewerLabel = v.reviewer_name || v.reviewer_username;
          return (
            <li key={v.version} className={clsx(current && styles.versionCurrent)}>
              <span className={styles.versionNo}>
                {links && !current ? <Link to={to}>v{v.version}</Link> : `v${v.version}`}
              </span>
              <span className={clsx(styles.bumpTag, styles[`bump_${v.bump}`])}>{BUMP_LABELS[v.bump] || v.bump}</span>
              <time className={styles.versionDate} dateTime={at.iso}>
                {at.date}
              </time>
              <span className={styles.versionLog}>
                {v.changelog}
                {current && <span className={styles.versionHere}> · đang xem</span>}
              </span>
              <code className={styles.versionHash} title={`SHA-256: ${v.sha256}`}>
                {String(v.sha256 || '').slice(0, 12)}
              </code>
              {reviewerLabel && (
                <div className={styles.versionReviewer}>
                  Người duyệt: <AuthorName name={reviewerLabel} username={v.reviewer_username} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {links && citeUrl && (
        <p className={styles.versionNote}>
          Trích dẫn bản này: <code>{citeUrl}</code>
        </p>
      )}
      <p className={styles.versionNote}>
        Mỗi bản đã đăng được khoá cứng: không ai sửa hay xoá được, kể cả tác giả và ban quản trị. Mã cuối dòng là
        SHA-256 của tiêu đề, tóm tắt và nội dung bản đó.
      </p>
    </section>
  );
}
