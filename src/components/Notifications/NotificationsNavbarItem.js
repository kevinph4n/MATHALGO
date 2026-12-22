import React, { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useHistory, useLocation } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { formatPostedAt } from '../../lib/articleFormat';
import useAuthSession from '../Auth/useAuthSession';
import Avatar from '../Profile/Avatar';
import styles from './styles.module.css';

export const NOTIFICATIONS_UPDATED_EVENT = 'mathalgo:notifications-updated';

function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function NotificationLeading({ item }) {
  if ((item.kind === 'article_comment' || item.kind === 'comment_reply') && item.actor_name) {
    return <Avatar src={item.actor_avatar} name={item.actor_name} size={32} />;
  }
  const symbols = { article_published: '✓', article_returned: '!', article_collaborator: '+', collab_invite: '+', collab_response: '✓', team_request_approved: '✓', team_request_rejected: '!' };
  const symbol = symbols[item.kind] || '↑';
  return (
    <span className={clsx(styles.kindIcon, styles[`kind_${item.kind}`])} aria-hidden="true">
      {symbol}
    </span>
  );
}

/**
 * Mục thông báo trên navbar (đặt giữa Facebook và tên user).
 */
export default function NotificationsNavbarItem({ mobile = false, onClick }) {
  const { session, ready } = useAuthSession();
  const location = useLocation();
  const history = useHistory();
  const userId = session?.user?.id || null;

  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ unreadCount: 0, items: [] });
  const wrapRef = useRef(null);

  const load = useCallback(async () => {
    if (!userId || !supabase) {
      setData({ unreadCount: 0, items: [] });
      return;
    }
    const { data: res, error } = await supabase.rpc('get_my_notifications', { p_limit: 30 });
    if (error || !res) return;
    setData({
      unreadCount: Number(res.unread_count) || 0,
      items: Array.isArray(res.items) ? res.items : [],
    });
  }, [userId]);

  useEffect(() => {
    if (!ready) return undefined;
    load();
    if (!userId) return undefined;

    const onUpdate = () => load();
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
    window.addEventListener('focus', onUpdate);
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 60000);

    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
      window.removeEventListener('focus', onUpdate);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [ready, userId, location.pathname, load]);

  useEffect(() => {
    if (!open || mobile) return undefined;
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, mobile]);

  if (!ready || !session) return null;

  const markRead = async (ids) => {
    if (!supabase) return;
    setData((cur) => {
      const idSet = ids ? new Set(ids) : null;
      const items = cur.items.map((n) => (!idSet || idSet.has(n.id) ? { ...n, is_read: true } : n));
      return {
        items,
        unreadCount: items.filter((n) => !n.is_read).length,
      };
    });
    await supabase.rpc('mark_notifications_read', { p_ids: ids || null });
  };

  const openNotification = async (item) => {
    if (!item.is_read) {
      await markRead([item.id]);
    }
    setOpen(false);
    if (onClick) onClick();
    if (item.link) history.push(item.link);
  };

  const badgeText = data.unreadCount > 99 ? '99+' : String(data.unreadCount);

  const listContent = (
    <>
      <div className={styles.head}>
        <span className={styles.title}>Thông báo</span>
        {data.unreadCount > 0 && (
          <button type="button" className={styles.markAll} onClick={() => markRead(null)}>
            Đánh dấu đã đọc
          </button>
        )}
      </div>
      <div className={styles.listWrap}>
        {data.items.length === 0 ? (
          <p className={styles.empty}>Chưa có thông báo nào.</p>
        ) : (
          <ul className={styles.list}>
            {data.items.map((item) => {
              const at = formatPostedAt(item.created_at);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={clsx(styles.itemBtn, !item.is_read && styles.itemUnread)}
                    onClick={() => openNotification(item)}>
                    <NotificationLeading item={item} />
                    <div className={styles.itemContent}>
                      <p className={styles.itemBody}>{item.body}</p>
                      <time className={styles.itemTime} dateTime={at.iso}>
                        {at.time ? `${at.time} · ${at.date}` : at.date}
                      </time>
                    </div>
                    {!item.is_read && <span className={styles.unreadDot} aria-label="Chưa đọc" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );

  if (mobile) {
    return (
      <li className="menu__list-item">
        <button
          type="button"
          className={clsx('menu__link', styles.mobileToggle)}
          aria-expanded={open}
          onClick={() => {
            const next = !open;
            setOpen(next);
            if (next) load();
          }}>
          <span className={styles.mobileLabel}>
            <BellIcon />
            Thông báo
          </span>
          {data.unreadCount > 0 && <span className={styles.badge}>{badgeText}</span>}
        </button>
        {open && <div className={styles.mobilePanel}>{listContent}</div>}
      </li>
    );
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={clsx(styles.bellBtn, open && styles.bellBtnOpen)}
        aria-label={data.unreadCount > 0 ? `Thông báo (${data.unreadCount} chưa đọc)` : 'Thông báo'}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Thông báo"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) load();
        }}>
        <BellIcon />
        {data.unreadCount > 0 && <span className={styles.badge}>{badgeText}</span>}
      </button>

      {open && (
        <div className={styles.dropdown} role="dialog" aria-label="Danh sách thông báo">
          {listContent}
        </div>
      )}
    </div>
  );
}
