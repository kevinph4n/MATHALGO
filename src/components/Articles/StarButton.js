import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import useAuthSession from '../Auth/useAuthSession';
import styles from './styles.module.css';
import { articlePath } from '../../lib/articleFormat';

// ===== chữ: sửa ở đây =====
const LABEL_OFF = 'Thả sao';
const LABEL_ON = 'Đã thả sao';
const HINT = 'Thả sao để lưu bài viết bạn nhé!';
const HINT_MINE = 'Số người đã thả sao bài của bạn';

function StarIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z" />
    </svg>
  );
}

// nút thả sao cạnh tag chủ đề, đầu bài (supabase/article_stars.sql)
// chưa đăng nhập -> nút dẫn tới đăng nhập, bài của mình -> chỉ hiện số sao
export default function StarButton({ articleId }) {
  const { session, ready } = useAuthSession();
  const [state, setState] = useState({ loaded: false, count: 0, starred: false, isMine: false });
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!supabase || !ready) return undefined;
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('get_article_stars', { p_ids: [Number(articleId)] });
      if (!active || error || !Array.isArray(data)) return;
      const row = data[0];
      // not published (draft / pending preview): no stars
      if (!row) return;
      setState({ loaded: true, count: Number(row.count) || 0, starred: Boolean(row.starred), isMine: Boolean(row.is_mine) });
    })();
    return () => {
      active = false;
    };
  }, [articleId, ready, session?.user?.id]);

  if (!state.loaded) return null;

  const toggle = async () => {
    setBusy(true);
    setErrorText('');
    const { data, error } = await supabase.rpc('toggle_article_star', { p_article_id: Number(articleId) });
    setBusy(false);
    if (error || !data) {
      setErrorText('Không thả sao được. Bạn thử lại sau nha.');
      return;
    }
    setState((current) => ({ ...current, count: Number(data.count) || 0, starred: Boolean(data.starred) }));
    if (data.starred) track('article_starred');
  };

  const countText = `${state.count} sao`;

  let button;
  if (!session) {
    button = (
      <Link className={styles.starButton} to={`/login?next=${encodeURIComponent(articlePath(articleId))}`}>
        <StarIcon filled={false} /> {LABEL_OFF} · {countText}
      </Link>
    );
  } else if (state.isMine) {
    button = (
      <span className={clsx(styles.starButton, styles.starStatic)} title="Bạn không tự thả sao bài của mình được">
        <StarIcon filled /> {countText}
      </span>
    );
  } else {
    button = (
      <button
        type="button"
        className={clsx(styles.starButton, state.starred && styles.starOn)}
        aria-pressed={state.starred}
        disabled={busy}
        onClick={toggle}>
        <StarIcon filled={state.starred} /> {state.starred ? LABEL_ON : LABEL_OFF} · {countText}
      </button>
    );
  }

  return (
    <div className={styles.starBar}>
      <span className={styles.starHint}>{state.isMine ? HINT_MINE : HINT}</span>
      {button}
      {errorText && (
        <span role="alert" className={styles.starError}>
          {errorText}
        </span>
      )}
    </div>
  );
}
