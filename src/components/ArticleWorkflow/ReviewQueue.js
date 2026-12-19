import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { formatPostedAt } from '../../lib/articleFormat';
import { nextVersion, workflowError } from '../../lib/articleWorkflow';
import Avatar from '../Profile/Avatar';
import TopicBadge from '../Articles/TopicBadge';
import styles from './styles.module.css';

// hàng chờ duyệt (gửi trước nằm trên)
export default function ReviewQueue({ flash }) {
  // status: 'loading' | 'ready' | 'error'
  const [state, setState] = useState({ status: 'loading', items: [], errorText: '' });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('review_queue');
      if (!active) return;
      if (error) {
        setState({ status: 'error', items: [], errorText: workflowError(error, 'Không tải được hàng chờ duyệt.') });
      } else {
        setState({ status: 'ready', items: Array.isArray(data) ? data : [], errorText: '' });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {flash && (
        <div role="status" className={styles.flash}>
          {flash}
        </div>
      )}

      {state.status === 'loading' && <div className={styles.notice}>Đang tải…</div>}
      {state.status === 'error' && (
        <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
          {state.errorText}
        </div>
      )}
      {state.status === 'ready' && state.items.length === 0 && (
        <div className={styles.notice}>Không có bài nào đang chờ duyệt.</div>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <>
          <p className={styles.queueCount}>{state.items.length} bài đang chờ duyệt</p>
          <ul className={styles.cards}>
            {state.items.map((item) => {
              const at = formatPostedAt(item.submitted_at);
              const name = item.author_name || item.author_username || 'Ẩn danh';
              return (
                <li key={`${item.id}-${item.is_revision ? 'r' : 'a'}`}>
                  <Link to={`/articles/review?id=${item.id}`} className={clsx(styles.card, styles.queueCard)}>
                    <Avatar src={item.author_avatar} name={name} size={40} />
                    <div className={styles.queueMain}>
                      <div className={styles.cardTop}>
                        <TopicBadge topic={item.topic} />
                        {item.times_returned > 0 && (
                          <span className={styles.resubmitted}>Gửi lại lần {item.times_returned + 1}</span>
                        )}
                        {item.is_mine && <span className={styles.mine}>Bài của bạn</span>}
                        {item.is_revision && (
                          <span className={styles.resubmitted}>
                            Bản sửa v{item.current_version}
                            {item.bump ? ` → v${nextVersion(item.current_version, item.bump)} (${item.bump.toUpperCase()})` : ''}
                          </span>
                        )}
                      </div>
                      <div className={styles.cardTitle}>{item.title}</div>
                      <div className={styles.cardDate}>
                        {name}
                        {item.author_username ? ` (@${item.author_username})` : ''} · gửi lúc {at.time} {at.date}
                      </div>
                    </div>
                    <span className={styles.chevron} aria-hidden="true">
                      ›
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
