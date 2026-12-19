import React from 'react';
import Link from '@docusaurus/Link';
import { memberPath } from '../../lib/people';
import PersonPhoto from './PersonPhoto';
import styles from './styles.module.css';

// directory tile: photo, name, vietnamese name, role -> personal page
export default function PersonTile({ person }) {
  const vietnamese = String(person.vietnamese_name ?? '').trim();
  return (
    <li className={styles.tileItem}>
      <Link className={styles.tile} to={memberPath(person.id)}>
        <PersonPhoto photo={person.photo} name={person.english_name} />
        <span className={styles.tileName}>{person.english_name}</span>
        {vietnamese && <span className={styles.tileVietnamese}>({vietnamese})</span>}
        {person.role && <span className={styles.tileRole}>{person.role}</span>}
      </Link>
    </li>
  );
}
