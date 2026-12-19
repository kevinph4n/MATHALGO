import React from 'react';
import clsx from 'clsx';
import { PRIORITIES, STAGES, buildRows, toPercent } from '../../lib/roadmapFormat';
import styles from './styles.module.css';

const LANE_PX = 36; // bar height + gap
const PAD_PX = 10; // space above the first / below the last bar

// columns = stages (beginner -> professional), rows = priority, bars = items
export default function RoadmapChart({ items, selectedId, onSelect }) {
  const rows = buildRows(items);

  return (
    <div className={styles.scroller}>
      <div className={styles.chart}>
        <div className={styles.headRow}>
          <div className={styles.corner}>Mức ưu tiên</div>
          <div className={styles.stages}>
            {STAGES.map((stage) => (
              <div key={stage} className={styles.stage}>
                {stage}
              </div>
            ))}
          </div>
        </div>

        {PRIORITIES.map(({ key, label }) => {
          const row = rows[key];
          return (
            <div key={key} className={styles.row}>
              <div className={styles.rowLabel}>
                <span className={clsx(styles.dot, styles[`bar_${key}`])} aria-hidden="true" />
                {label}
              </div>
              <div className={styles.track} style={{ height: row.laneCount * LANE_PX + PAD_PX * 2 }}>
                {STAGES.map((stage) => (
                  <div key={stage} className={styles.cell} aria-hidden="true" />
                ))}
                {row.items.map((item) => {
                  const left = toPercent(item.start_at);
                  const width = toPercent(item.end_at) - left;
                  const selected = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={clsx(styles.bar, styles[`bar_${key}`], selected && styles.barSelected)}
                      style={{
                        left: `calc(${left}% + 2px)`,
                        width: `calc(${width}% - 4px)`,
                        top: PAD_PX + item.lane * LANE_PX,
                      }}
                      title={item.title}
                      aria-pressed={selected}
                      onClick={() => onSelect(selected ? null : item.id)}
                    >
                      <span className={styles.barText}>{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
