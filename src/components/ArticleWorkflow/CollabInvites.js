import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { articlePath } from '../../lib/articleFormat';
import { workflowError } from '../../lib/articleWorkflow';
import { profilePath } from '../../lib/username';
import TopicBadge from '../Articles/TopicBadge';
import styles from './styles.module.css';

// lời mời cộng tác gửi tới mình và các bài mình đang cộng tác
// tên mình chỉ hiện trong bài sau khi bấm chấp nhận, gỡ tên lúc nào cũng được
export default function CollabInvites() {
  const location = useLocation();
  const boxRef = useRef(null);
  const scrolledRef = useRef(false);
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ kind: '', text: '' });

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('my_collab_invites');
    setItems(error || !Array.isArray(data) ? [] : data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // link trong thông báo có #loi-moi, khung tải xong mới cuộn tới được
  useEffect(() => {
    if (!items || items.length === 0 || scrolledRef.current) return;
    if (location.hash === '#loi-moi' && boxRef.current) {
      scrolledRef.current = true;
      boxRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [items, location.hash]);

  const respond = async (item, accept) => {
    const question = accept
      ? null
      : item.status === 'accepted'
        ? `Gỡ tên bạn khỏi bài “${item.title}”? Gỡ rồi thì không nhận lại được, trừ khi tác giả mời lại từ đầu.`
        : `Từ chối cộng tác bài “${item.title}”? Từ chối rồi thì không đổi ý được, trừ khi tác giả mời lại từ đầu.`;
    if (question && !window.confirm(question)) return;
    setBusyId(item.article_id);
    setMessage({ kind: '', text: '' });
    const { error } = await supabase.rpc('respond_collab_invite', { p_id: item.article_id, p_accept: accept });
    setBusyId(null);
    if (error) {
      setMessage({ kind: 'error', text: workflowError(error, 'Không thực hiện được. Bạn thử lại sau nha.') });
    } else {
      setMessage({
        kind: 'ok',
        text: accept
          ? 'Đã nhận lời. Tên bạn sẽ hiện trong bài khi bài được đăng.'
          : item.status === 'accepted'
            ? 'Đã gỡ tên bạn khỏi bài.'
            : 'Đã từ chối lời mời.',
      });
      window.dispatchEvent(new Event('mathalgo:notifications-updated'));
    }
    load();
  };

  if (!items || (items.length === 0 && !message.text)) return null;

  const pending = items.filter((item) => item.status === 'pending');
  const accepted = items.filter((item) => item.status === 'accepted');

  const card = (item) => {
    const busy = busyId === item.article_id;
    const published = item.article_status === 'published';
    return (
      <li key={item.article_id} className={clsx(styles.card, styles.inviteCard)}>
        <div className={styles.cardTop}>
          <TopicBadge topic={item.topic} />
          <span className={styles.cardDate}>
            Tác giả{' '}
            {item.author_username ? (
              <Link to={profilePath(item.author_username)}>{item.author_name}</Link>
            ) : (
              item.author_name
            )}
          </span>
        </div>
        <div className={styles.cardTitle}>{item.title}</div>
        {!published && item.status === 'pending' && (
          <div className={styles.inviteNote}>Bài chưa đăng. Bạn nhận lời thì tên hiện trong bài khi bài được duyệt.</div>
        )}
        <div className={styles.cardActions}>
          {item.status === 'pending' ? (
            <>
              <button
                type="button"
                className="button button--sm button--primary"
                disabled={busy}
                onClick={() => respond(item, true)}>
                Chấp nhận
              </button>
              <button
                type="button"
                className="button button--sm button--secondary"
                disabled={busy}
                onClick={() => respond(item, false)}>
                Từ chối
              </button>
            </>
          ) : (
            <button
              type="button"
              className={clsx('button button--sm button--link', styles.dangerLink)}
              disabled={busy}
              onClick={() => respond(item, false)}>
              Gỡ tên tôi
            </button>
          )}
          {published && (
            <Link className="button button--sm button--secondary button--outline" to={articlePath(item.article_id)}>
              Xem bài
            </Link>
          )}
        </div>
      </li>
    );
  };

  return (
    <section id="loi-moi" ref={boxRef} className={styles.invites}>
      {message.text && (
        <div role="status" className={clsx(styles.flash, message.kind === 'error' && styles.flashError)}>
          {message.text}
        </div>
      )}
      {pending.length > 0 && (
        <>
          <h2 className={styles.sectionTitle}>Lời mời cộng tác</h2>
          <ul className={styles.cards}>{pending.map(card)}</ul>
        </>
      )}
      {accepted.length > 0 && (
        <>
          <h2 className={styles.sectionTitle}>Bài tôi cộng tác</h2>
          <ul className={styles.cards}>{accepted.map(card)}</ul>
        </>
      )}
    </section>
  );
}
