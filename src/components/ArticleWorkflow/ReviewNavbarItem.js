import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useReviewer from './useReviewer';
import styles from './styles.module.css';

// navbar "Duyệt bài viết" ("custom-reviewLink", see src/theme/NavbarItem/ComponentTypes.js)
// chỉ hiện với admin / reviewer, kèm số bài đang chờ
export default function ReviewNavbarItem({ mobile = false, onClick, label = 'Duyệt bài viết' }) {
  const { isReviewer, pendingCount } = useReviewer();
  if (!isReviewer) return null;

  const content = (
    <>
      {label}
      {pendingCount > 0 && (
        <span className={styles.navCount} aria-label={`${pendingCount} bài chờ duyệt`}>
          {pendingCount > 99 ? '99+' : pendingCount}
        </span>
      )}
    </>
  );

  if (mobile) {
    return (
      <li className="menu__list-item">
        <Link className="menu__link" to="/articles/review" onClick={onClick}>
          {content}
        </Link>
      </li>
    );
  }

  return (
    <Link className={clsx('navbar__item navbar__link', styles.navLink)} to="/articles/review" onClick={onClick}>
      {content}
    </Link>
  );
}
