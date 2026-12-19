import React from 'react';
import clsx from 'clsx';
import { ROLE_ICONS, ROLE_LABELS, nextRank, rankFor } from '../../lib/ranks';
import styles from './badges.module.css';

function RoleIcon({ icon }) {
  if (!icon || !Array.isArray(icon.paths)) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill={icon.fill ? 'currentColor' : 'none'}
      stroke={icon.fill ? 'none' : 'currentColor'}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round">
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// roles (solid, square, icon) + rank (light tint, round) under the name on a profile page
export default function Badges({ roles, articlesCount }) {
  const rank = rankFor(articlesCount);
  const next = nextRank(articlesCount);
  const known = (Array.isArray(roles) ? roles : []).filter((role) => ROLE_LABELS[role]);
  const tip = next
    ? `${articlesCount || 0} bài đã đăng · còn ${next.remaining} bài nữa lên ${next.name}`
    : `${articlesCount || 0} bài đã đăng · rank cao nhất`;

  return (
    <div className={styles.badges}>
      {known.map((role) => (
        <span key={role} className={clsx(styles.role, styles[`role_${role}`])}>
          <span className={styles.roleIcon} aria-hidden="true">
            <RoleIcon icon={ROLE_ICONS[role]} />
          </span>
          {ROLE_LABELS[role]}
        </span>
      ))}
      <span className={clsx(styles.rank, styles[`rank_${rank.key}`])} title={tip}>
        {rank.key === 'legendary' ? (
          <>
            <span className={styles.legendFirst}>{rank.name[0]}</span>
            {rank.name.slice(1)}
          </>
        ) : (
          rank.name
        )}
      </span>
    </div>
  );
}
