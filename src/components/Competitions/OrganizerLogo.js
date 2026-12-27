import React, { useState } from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { safeImagePaths } from '../../lib/competitionFormat';
import styles from './styles.module.css';

// logo ban tổ chức (cột competitions.logo, file nằm trong static/img/competitions/logos)
// chưa có logo hoặc ảnh lỗi thì hiện chữ cái đầu của ban tổ chức
export default function OrganizerLogo({ competition, className }) {
  const [path] = safeImagePaths([competition.logo]);
  const src = useBaseUrl(path || '/');
  const [failed, setFailed] = useState(false);
  const name = String(competition.organizer || competition.title || '?').trim();
  if (path && !failed) {
    return (
      <img
        className={clsx(styles.logo, className)}
        src={src}
        alt={competition.organizer ? `Logo ${competition.organizer}` : ''}
        width="120"
        height="80"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className={clsx(styles.logo, styles.logoFallback, className)} aria-hidden="true">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
