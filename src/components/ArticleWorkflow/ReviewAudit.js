import React from 'react';
import { LINK_BLOCK_REASONS } from '../../lib/linkSafety';
import { publicImageUrl } from '../../lib/articleImageUpload';
import styles from './styles.module.css';

// soát trước khi đăng: mọi link ngoài + mọi ảnh của bài ở 1 chỗ
// audit: { links, images: [{ name, used }], missing: [name], status, errorText } (ReviewPanel tính)
export default function ReviewAudit({ folder, audit }) {
  const unused = audit.images.filter((image) => !image.used);

  return (
    <div className={styles.reviewBox}>
      <div className={styles.label}>Soát trước khi đăng</div>

      {audit.declarationMissing.length > 0 ? (
        <p className={styles.auditBad}>
          Khai báo còn thiếu: {audit.declarationMissing.join(', ')} (bài gửi trước khi có luật khai báo). Nên trả về để
          tác giả điền.
        </p>
      ) : (
        <p className={styles.muted}>Khai báo: đủ (xem đầu bài). Đối chiếu “Dùng AI” với văn phong, code của bài.</p>
      )}

      <p className={styles.muted}>
        Link ngoài ({audit.links.length}){audit.links.length === 0 && ': không có'}
      </p>
      {audit.links.length > 0 && (
        <ul className={styles.auditList}>
          {audit.links.map((link, i) => (
            <li key={i}>
              <strong>{link.host || '?'}</strong>
              {link.ok ? (
                <>
                  {' '}
                  <a href={link.href} target="_blank" rel="noopener noreferrer nofollow">
                    {link.href}
                  </a>
                </>
              ) : (
                <span className={styles.auditBad}> bị chặn: {LINK_BLOCK_REASONS[link.reason]}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className={styles.muted}>
        Ảnh trong folder ({audit.images.length}){audit.status === 'loading' && ': đang tải…'}
        {audit.status === 'error' && `: ${audit.errorText}`}
      </p>
      {audit.images.length > 0 && (
        <ul className={styles.auditImages}>
          {audit.images.map((image) => (
            <li key={image.name} className={image.used ? undefined : styles.auditUnused}>
              <a href={publicImageUrl(folder, image.name)} target="_blank" rel="noopener noreferrer">
                <img src={publicImageUrl(folder, image.name)} alt="" loading="lazy" />
              </a>
              <span>{image.used ? 'dùng trong bài' : 'không dùng → xoá khi đăng'}</span>
            </li>
          ))}
        </ul>
      )}
      {audit.missing.length > 0 && (
        <p className={styles.auditBad}>Bài gọi ảnh không có trong folder: {audit.missing.join(', ')}</p>
      )}

      <p className={styles.muted}>
        Kiểm: ảnh không có nội dung nhạy cảm, ảnh không phải của tác giả thì có ghi nguồn; link dẫn đúng nơi bài mô tả.
        {unused.length > 0 && ` Bấm “Duyệt & đăng” sẽ xoá ${unused.length} ảnh không dùng.`}
      </p>
    </div>
  );
}
