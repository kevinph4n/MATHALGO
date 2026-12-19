import React from 'react';
import clsx from 'clsx';
import { formatPostedAt } from '../../lib/articleFormat';
import styles from './styles.module.css';

// lịch sử duyệt: mới nhất trên cùng
export default function ReviewNotes({ notes, title = 'Góp ý từ ban duyệt' }) {
  const list = Array.isArray(notes) ? notes : [];
  if (list.length === 0) return null;

  return (
    <section className={styles.notes} aria-label={title}>
      <h2 className={styles.notesTitle}>{title}</h2>
      <ol className={styles.notesList}>
        {list.map((item, i) => {
          const at = formatPostedAt(item.created_at);
          const returned = item.action === 'returned';
          return (
            <li
              key={`${item.created_at}-${i}`}
              className={clsx(styles.noteItem, returned ? styles.noteReturned : styles.notePublished)}>
              <div className={styles.noteHead}>
                <strong>{returned ? 'Trả về' : 'Đã duyệt'}</strong>
                <span>
                  bởi @{item.reviewer} · {at.time} {at.date}
                </span>
              </div>
              {item.note && <p className={styles.noteText}>{item.note}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
