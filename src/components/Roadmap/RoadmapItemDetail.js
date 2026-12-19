import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { COSTS, PRIORITIES, isInternalUrl, safeResourceUrl, sortResources, stageRange } from '../../lib/roadmapFormat';
import styles from './styles.module.css';

function ResourceLink({ resource }) {
  const url = safeResourceUrl(resource.url);
  if (!url) return <span className={styles.resourceName}>{resource.title}</span>;
  if (isInternalUrl(url)) {
    return (
      <Link className={styles.resourceName} to={url}>
        {resource.title}
      </Link>
    );
  }
  return (
    <a className={styles.resourceName} href={url} target="_blank" rel="noopener noreferrer">
      {resource.title}
    </a>
  );
}

// panel under the chart for the clicked bar
export default function RoadmapItemDetail({ item, onClose }) {
  const priority = PRIORITIES.find((p) => p.key === item.priority);
  const resources = sortResources(item.roadmap_resources);

  return (
    <section className={styles.detail} aria-live="polite">
      <div className={styles.detailHead}>
        <div>
          <h2 className={styles.detailTitle}>{item.title}</h2>
          <div className={styles.detailMeta}>
            <span className={clsx(styles.detailBadge, styles[`bar_${item.priority}`])}>
              {priority ? priority.label : item.priority}
            </span>
            <span>{stageRange(item.start_at, item.end_at)}</span>
          </div>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Đóng">
          ×
        </button>
      </div>

      {item.description && <p className={styles.detailText}>{item.description}</p>}
      {!item.description && resources.length === 0 && (
        <p className={clsx(styles.detailText, styles.muted)}>Chưa có mô tả.</p>
      )}

      {resources.length > 0 && (
        <div className={styles.resources}>
          <h3 className={styles.resourcesTitle}>Học ở đâu?</h3>
          <ul className={styles.resourceList}>
            {resources.map((resource) => (
              <li key={resource.id} className={styles.resource}>
                <ResourceLink resource={resource} />
                {COSTS[resource.cost] && (
                  <span className={clsx(styles.cost, styles[`cost_${resource.cost}`])}>{COSTS[resource.cost]}</span>
                )}
                {resource.note && <span className={styles.resourceNote}>{resource.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
