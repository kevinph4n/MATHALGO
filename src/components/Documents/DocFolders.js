import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { findFirstSidebarItemLink, useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';

// number of documents inside a folder (sub-folders included)
function countDocs(items) {
  return (items || []).reduce(
    (sum, item) => sum + (item.type === 'category' ? countDocs(item.items) : item.type === 'link' ? 1 : 0),
    0,
  );
}

// ảnh bìa, không có ảnh thì hiện tên khóa
function Cover({ src, label }) {
  const resolved = useBaseUrl(src || '/');
  const [failed, setFailed] = useState(false);
  return (
    <div className={styles.cover}>
      {src && !failed ? (
        <img className={styles.coverImage} src={resolved} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className={styles.coverPlaceholder}>{label}</span>
      )}
    </div>
  );
}

function FolderCard({ item, unit, units }) {
  const props = item.customProps || {};
  const href = item.href || findFirstSidebarItemLink(item);
  const count = countDocs(item.items);
  if (!href) return null;
  // thẻ chỉ lấy đoạn đầu, đọc đủ thì vào trang khóa học
  const description = String(props.description ?? '').trim().split('\n\n')[0];

  return (
    <li>
      <Link to={href} className={styles.card}>
        <Cover src={props.image} label={item.label} />
        <span className={styles.body}>
          <strong className={styles.title}>{item.label}</strong>
          {description && <span className={styles.description}>{description}</span>}
          <span className={styles.meta}>
            {count} {count === 1 ? unit : units}
          </span>
        </span>
      </Link>
    </li>
  );
}

// trang đầu Góc Học Tập: mỗi khóa 1 thẻ (thông tin trong _category_.json: customProps.description, image)
// unit / units: chữ đếm số bài
export default function DocFolders({ unit = 'bài', units = unit }) {
  const sidebar = useDocsSidebar();
  const folders = (sidebar?.items || []).filter((item) => item.type === 'category');
  if (folders.length === 0) return null;

  return (
    <ul className={styles.grid}>
      {folders.map((item) => (
        <FolderCard key={item.label} item={item} unit={unit} units={units} />
      ))}
    </ul>
  );
}
