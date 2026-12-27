import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// dãy nút lọc, '' là tất cả. Điện thoại thì vuốt ngang
// counts { [nhãn]: số lượng }, số 0 thì không hiện
export default function TopicFilter({ topics, value, onChange, label = 'Chủ đề', counts = null, total = null }) {
  const options = [{ key: '', text: 'Tất cả', count: total }].concat(
    topics.map((topic) => ({ key: topic, text: topic, count: counts ? counts[topic] || 0 : null })),
  );
  return (
    <div className={styles.chips} role="group" aria-label={`Lọc theo ${label.toLowerCase()}`}>
      {options.map((option) => (
        <button
          key={option.key || 'all'}
          type="button"
          className={clsx(styles.chip, value === option.key && styles.chipOn)}
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}>
          {option.text}
          {option.count > 0 && <span className={styles.chipCount}>{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
