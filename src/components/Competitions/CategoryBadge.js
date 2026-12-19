import React from 'react';
import clsx from 'clsx';
import { categoryVariant } from '../../lib/competitionFormat';
import articleStyles from '../Articles/styles.module.css';
import styles from './styles.module.css';

// category label
export default function CategoryBadge({ category }) {
  const label = String(category ?? '').trim();
  if (!label) return null;
  return <span className={clsx(articleStyles.topic, styles[`category_${categoryVariant(label)}`])}>{label}</span>;
}
