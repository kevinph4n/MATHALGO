import React, { useState } from 'react';
import { supabase } from '../../supabaseClient';
import styles from './styles.module.css';

// storage bucket for article / competition images (see supabase/article_images.sql)
export const ARTICLE_IMAGE_BUCKET = 'article-images';

// [hình ten.png] -> <folder>/ten.png in the bucket, e.g. articles/3/ten.png
export default function ArticleImage({ folder, name, caption }) {
  const [failed, setFailed] = useState(false);
  const url =
    supabase && folder ? supabase.storage.from(ARTICLE_IMAGE_BUCKET).getPublicUrl(`${folder}/${name}`).data.publicUrl : null;

  if (!url || failed) {
    return (
      <div className={styles.imageMissing} role="img" aria-label={caption || name}>
        Image not found: {folder ? `${folder}/` : ''}
        {name}
      </div>
    );
  }

  return (
    <figure className={styles.figure}>
      <img className={styles.figureImage} src={url} alt={caption || name} loading="lazy" onError={() => setFailed(true)} />
      {caption && <figcaption className={styles.figcaption}>{caption}</figcaption>}
    </figure>
  );
}
