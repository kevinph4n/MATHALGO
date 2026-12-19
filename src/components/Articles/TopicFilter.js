import React, { useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';

// topic filter dropdown ('' = all)
export default function TopicFilter({ topics, value, onChange, label = 'Chủ đề', id = 'article-topic-filter' }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const rootRef = useRef(null);

  // sync when cleared from outside (x chip)
  useEffect(() => {
    setDraft(value);
  }, [value]);

  // close on outside click / esc
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const apply = (event) => {
    event.preventDefault();
    onChange(draft);
    setOpen(false);
  };

  return (
    <div className={styles.filter} ref={rootRef}>
      {value && (
        <button
          type="button"
          className={styles.activeFilter}
          onClick={() => onChange('')}
          title="Bỏ lọc"
        >
          {label}: <strong>{value}</strong> <span aria-hidden="true">×</span>
          <span className={styles.srOnly}>Bỏ lọc</span>
        </button>
      )}

      <button
        type="button"
        className={styles.filterButton}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        Lọc <span className={styles.caret} aria-hidden="true" />
      </button>

      {open && (
        <form className={styles.filterPanel} onSubmit={apply}>
          <div className={styles.filterHead}>Chỉ hiện:</div>
          <div className={styles.filterField}>
            <label className={styles.filterLabel} htmlFor={id}>
              {label}:
            </label>
            <select
              id={id}
              className={styles.select}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            >
              <option value="">(Tất cả)</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.filterFoot}>
            <button type="submit" className="button button--primary button--sm">
              Áp dụng
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
