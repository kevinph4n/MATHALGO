import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { formatPostedAt } from '../../lib/articleFormat';
import { workflowError } from '../../lib/articleWorkflow';
import TopicBadge from '../Articles/TopicBadge';
import StatusBadge from './StatusBadge';
import styles from './styles.module.css';

// danh sách bài đã xoá (thùng rác), mới xoá nằm trên
export default function DeletedArticles({ flash }) {
  // status: 'loading' | 'ready' | 'error'
  const [state, setState] = useState({ status: 'loading', items: [], errorText: '' });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('admin_deleted_articles');
      if (!active) return;
      if (error) {
        setState({ status: 'error', items: [], errorText: workflowError(error, 'Không tải được bài đã xoá.') });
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
        <div className={styles.notice}>Chưa có bài nào bị xoá.</div>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <>
          <p className={styles.queueCount}>{state.items.length} bài đã xoá</p>
          <ul className={styles.cards}>
            {state.items.map((item) => {
              const at = formatPostedAt(item.deleted_at);
              const author = item.author_username ? `@${item.author_username}` : item.author_name || 'Ẩn danh';
              return (
                <li key={item.id}>
                  <Link to={`/articles/deleted?id=${item.id}`} className={clsx(styles.card, styles.queueCard)}>
                    <div className={styles.queueMain}>
                      <div className={styles.cardTop}>
                        <TopicBadge topic={item.topic} />
                        <StatusBadge status={item.status} />
                      </div>
                      <div className={styles.cardTitle}>{item.title}</div>
                      <div className={styles.cardDate}>
                        Bài của {author} · xoá bởi @{item.deleted_by} lúc {at.time} {at.date}
                      </div>
                      {item.reason && <div className={styles.deletedReason}>Lý do: {item.reason}</div>}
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
