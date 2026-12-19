import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import { authorInitial, avatarColor } from '../../lib/articleFormat';
import { personPhotoUrl } from '../../lib/people';
import styles from './styles.module.css';

// round portrait, colored initial as fallback
export default function PersonPhoto({ photo, name, size = 'tile' }) {
  const url = personPhotoUrl(photo);
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [photo]);

  const className = clsx(styles.photo, size === 'profile' ? styles.photoProfile : styles.photoTile);

  if (url && !failed) {
    return <img className={className} src={url} alt={name} loading="lazy" onError={() => setFailed(true)} />;
  }

  return (
    <span className={clsx(className, styles.photoFallback)} style={{ backgroundColor: avatarColor(name) }} aria-hidden="true">
      {authorInitial(name)}
    </span>
  );
}
