import React from 'react';
import PersonTile from './PersonTile';
import styles from './styles.module.css';

// one group of the directory: title, short line, grid of people
// nhóm chưa có ai thì ẩn hẳn (trang công khai kg hiện "No members yet.")
export default function PeopleGroup({ id, title, intro, people }) {
  if (!people || people.length === 0) return null;
  return (
    <section id={id} className={styles.group} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.groupTitle}>
        {title}
      </h2>
      {intro && <p className={styles.groupIntro}>{intro}</p>}

      <ul className={styles.grid}>
        {people.map((person) => (
          <PersonTile key={person.id} person={person} />
        ))}
      </ul>
    </section>
  );
}
