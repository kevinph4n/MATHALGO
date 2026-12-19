import React from 'react';
import clsx from 'clsx';
import { topicLabel, topicVariant } from '../../lib/articleFormat';
import styles from './styles.module.css';

// topic label
export default function TopicBadge({ topic }) {
  const label = String(topic ?? '').trim();
  if (!label) return null;
  return (
    <span className={clsx(styles.topic, styles[`topic_${topicVariant(label)}`])}>{topicLabel(label)}</span>
  );
}
