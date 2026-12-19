import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// full-width doc main (no sidebar column)
export default function DocRootLayoutMain({ children }) {
  return (
    <main className={styles.docMainContainer}>
      <div className={clsx('container padding-top--md padding-bottom--lg', styles.docItemWrapper)}>{children}</div>
    </main>
  );
}
