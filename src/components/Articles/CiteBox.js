import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { SITE_URL, buildCitations } from '../../lib/articleMeta';
import { articlePath } from '../../lib/articleFormat';
import { profilePath } from '../../lib/username';
import Avatar from '../Profile/Avatar';
import styles from './styles.module.css';

const FORMATS = [
  { key: 'text', label: 'Văn bản' },
  { key: 'bibtex', label: 'BibTeX' },
];

// cuối bài, ai viết và cách trích dẫn đúng bản đang xem
export default function CiteBox({ article, info, version }) {
  const [format, setFormat] = useState('text');
  const [copied, setCopied] = useState(false);
  const citations = buildCitations({ article, info, version, url: SITE_URL + articlePath(article.id, version || '') });
  const value = citations[format];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={styles.cite} aria-label="Tác giả và trích dẫn">
      <div className={styles.citeAuthor}>
        <Avatar src={article.author_avatar} name={article.author_name} size={44} />
        <div>
          <strong>{article.author_name}</strong>
          {article.author_username ? (
            <Link to={profilePath(article.author_username)}>Xem hồ sơ và các bài khác</Link>
          ) : (
            <span>Tác giả bài viết</span>
          )}
        </div>
      </div>

      <div className={styles.citeHead}>
        <h2 className={styles.versionsTitle}>Trích dẫn bài này</h2>
        <div className={styles.chips} role="group" aria-label="Kiểu trích dẫn">
          {FORMATS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={clsx(styles.chip, format === item.key && styles.chipOn)}
              aria-pressed={format === item.key}
              onClick={() => setFormat(item.key)}>
              {item.label}
            </button>
          ))}
          <button type="button" className={styles.chip} onClick={copy}>
            <span aria-live="polite">{copied ? 'Đã chép' : 'Chép'}</span>
          </button>
        </div>
      </div>
      <pre className={styles.citeText}>{value}</pre>
    </section>
  );
}
