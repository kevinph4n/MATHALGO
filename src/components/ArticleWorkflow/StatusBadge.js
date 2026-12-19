import React from 'react';
import clsx from 'clsx';
import { STATUS_LABELS } from '../../lib/articleWorkflow';
import styles from './styles.module.css';

// Nháp / Chờ duyệt / Bị trả về / Đã đăng
export default function StatusBadge({ status }) {
  if (!STATUS_LABELS[status]) return null;
  return <span className={clsx(styles.status, styles[`status_${status}`])}>{STATUS_LABELS[status]}</span>;
}
