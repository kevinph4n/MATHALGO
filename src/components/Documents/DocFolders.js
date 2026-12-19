import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { findFirstSidebarItemLink, useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import { RowAbstract } from '../Articles/ArticleList';
import articleStyles from '../Articles/styles.module.css';
import styles from './styles.module.css';

// number of documents inside a folder (sub-folders included)
function countDocs(items) {
  return (items || []).reduce(
    (sum, item) => sum + (item.type === 'category' ? countDocs(item.items) : item.type === 'link' ? 1 : 0),
    0,
  );
}

// ảnh bìa nhỏ đầu dòng (kg có ảnh: chữ cái đầu)
function Thumb({ src, label }) {
  const resolved = useBaseUrl(src || '/');
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img className={styles.docRowThumb} src={resolved} alt="" loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <span className={styles.docIndex} aria-hidden="true">
      {String(label || '?').slice(0, 1)}
    </span>
  );
}

// 1 thư mục = 1 dòng giống danh sách Bài viết; mô tả (customProps.description) nhiều dòng + link được
function FolderRow({ item, unit, units }) {
  const props = item.customProps || {};
  const href = item.href || findFirstSidebarItemLink(item);
  const count = countDocs(item.items);
  if (!href) return null;
  const description = String(props.description ?? '').trim();

  return (
    <li className={articleStyles.item}>
      <Link to={href} className={styles.docRow}>
        <Thumb src={props.image} label={item.label} />
        <span className={articleStyles.rowTitle}>{item.label}</span>
        <span className={styles.docCount}>
          {count} {count === 1 ? unit : units}
        </span>
      </Link>
      {description && <RowAbstract text={description} />}
    </li>
  );
}

// trang đầu Góc Học Tập: mỗi thư mục lớn 1 dòng (thông tin trong _category_.json: customProps.description, image)
// unit / units: chữ đếm số bài
export default function DocFolders({ unit = 'bài', units = unit }) {
  const sidebar = useDocsSidebar();
  const folders = (sidebar?.items || []).filter((item) => item.type === 'category');
  if (folders.length === 0) return null;

  return (
    <ul className={articleStyles.list}>
      {folders.map((item) => (
        <FolderRow key={item.label} item={item} unit={unit} units={units} />
      ))}
    </ul>
  );
}
