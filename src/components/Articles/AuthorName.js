import React from 'react';
import Link from '@docusaurus/Link';
import { useHistory } from '@docusaurus/router';
import { profilePath } from '../../lib/username';
import styles from './styles.module.css';

// author profile link, inLink: span role="link" (no nested <a>)
export default function AuthorName({ name, username, inLink = false }) {
  const history = useHistory();
  const label = <strong>{name}</strong>;

  if (!username) return label;

  const to = profilePath(username);
  const title = `@${username}`;

  if (!inLink) {
    return (
      <Link className={styles.authorLink} to={to} title={title}>
        {label}
      </Link>
    );
  }

  const go = (event) => {
    event.preventDefault();
    event.stopPropagation();
    history.push(to);
  };

  return (
    <span
      className={styles.authorLink}
      role="link"
      tabIndex={0}
      title={title}
      onClick={go}
      onKeyDown={(event) => {
        if (event.key === 'Enter') go(event);
      }}
    >
      {label}
    </span>
  );
}
