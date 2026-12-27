import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// đầu trang dùng chung cho các mục lớn, cùng kiểu chữ với trang chủ
// actions là các nút bên phải (xuống dưới khi ở điện thoại)
export default function PageHero({ title, children, actions = null, className }) {
  return (
    <header className={clsx(styles.hero, className)}>
      <div className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        {children && <div className={styles.intro}>{children}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
