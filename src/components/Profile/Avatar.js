import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { supabase } from '../../supabaseClient';
import { AVATAR_BUCKET, isPresetAvatar, uploadObjectName } from '../../lib/avatars';
import { authorInitial, avatarColor } from '../../lib/articleFormat';
import styles from './styles.module.css';

// public url of an uploaded avatar (no network call)
function uploadedUrl(path) {
  const name = uploadObjectName(path);
  if (!name || !supabase) return null;
  return supabase.storage.from(AVATAR_BUCKET).getPublicUrl(name).data.publicUrl || null;
}

// preset or uploaded image, colored initial as fallback
export default function Avatar({ src, name, size = 40, className }) {
  const preset = isPresetAvatar(src);
  const presetUrl = useBaseUrl(preset ? src : '/');
  const url = preset ? presetUrl : uploadedUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  const box = { width: size, height: size, fontSize: Math.round(size * 0.45) };

  if (url && !failed) {
    return (
      <img
        className={clsx(styles.avatar, className)}
        style={box}
        src={url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className={clsx(styles.avatar, styles.avatarFallback, className)}
      style={{ ...box, backgroundColor: avatarColor(name) }}
      aria-hidden="true"
    >
      {authorInitial(name)}
    </span>
  );
}
