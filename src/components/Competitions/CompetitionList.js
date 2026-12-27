import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { daysLeft, deadlineStatus, formatDeadline } from '../../lib/competitionFormat';
import MathText from '../Articles/MathText';
import CategoryBadge from './CategoryBadge';
import OrganizerLogo from './OrganizerLogo';
import styles from './styles.module.css';

function Deadline({ deadline }) {
  const status = deadlineStatus(deadline);
  if (status === 'tba') return <span className={styles.deadline}>Chưa công bố hạn</span>;
  const { date, iso } = formatDeadline(deadline);
  return (
    <time className={styles.deadline} dateTime={iso}>
      {status === 'open' && <strong>{daysLeft(deadline)}</strong>}
      <span>{status === 'open' ? `Hạn ${date}` : `Đã đóng ${date}`}</span>
    </time>
  );
}

function CompetitionCard({ competition, open }) {
  const description = String(competition.description ?? '').trim();
  return (
    <li className={clsx(styles.card, open ? styles.cardOpen : styles.cardClosed)}>
      <OrganizerLogo competition={competition} />
      <div className={styles.cardMain}>
        <div className={styles.cardTop}>
          <CategoryBadge category={competition.category} />
        </div>
        <h3 className={styles.cardTitle}>
          <Link to={`/competitions/read?id=${competition.id}`}>{competition.title}</Link>
        </h3>
        {competition.organizer && <p className={styles.organizer}>{competition.organizer}</p>}
        {open && description && (
          <div className={styles.cardText}>
            <MathText text={description} sidenotes={false} xrefs={false} />
          </div>
        )}
        <Deadline deadline={competition.deadline} />
      </div>
    </li>
  );
}

// chia 2 phần, còn nhận đăng ký và đã qua
export default function CompetitionList({ competitions }) {
  const open = competitions.filter((item) => deadlineStatus(item.deadline) !== 'closed');
  const closed = competitions.filter((item) => deadlineStatus(item.deadline) === 'closed');
  return (
    <>
      <section className={styles.group} aria-labelledby="competitions-open">
        <h2 id="competitions-open" className={styles.groupTitle}>
          Đang nhận đăng ký
        </h2>
        {open.length > 0 ? (
          <ul className={styles.gridOpen}>
            {open.map((item) => (
              <CompetitionCard key={item.id} competition={item} open />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Hiện chưa có cuộc thi nào đang mở.</p>
        )}
      </section>
      {closed.length > 0 && (
        <section className={styles.group} aria-labelledby="competitions-closed">
          <h2 id="competitions-closed" className={styles.groupTitle}>
            Đã qua
          </h2>
          <ul className={styles.gridClosed}>
            {closed.map((item) => (
              <CompetitionCard key={item.id} competition={item} open={false} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
