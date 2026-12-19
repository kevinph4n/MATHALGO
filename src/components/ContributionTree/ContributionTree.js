import React, { useEffect, useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import { useColorMode } from '@docusaurus/theme-common';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { withDevDetail } from '../../lib/devError';
import { track } from '../../lib/analytics';
import { GLOW_MIN_STARS, groupByMonth } from '../../lib/contributionTree';
import TreeCustomize from './TreeCustomize';
import TreeView from './TreeView';
import styles from './styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Cây đóng góp';

// trang cây đóng góp: mathalgo.com/<username>?view=tree
export default function ContributionTree({ username }) {
  // status: 'loading' | 'ready' | 'notfound' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', data: null, errorText: '' });
  // 'view' | 'customize'
  const [mode, setMode] = useState('view');
  // màu cây theo nút sáng / tối của web
  const { colorMode } = useColorMode();
  // nút góc phải dưới: dính góc màn hình, tới cuối trang thì đứng ngay trên footer (kg đè lên)
  const [footerLift, setFooterLift] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const footer = document.querySelector('footer.footer, footer');
      const top = footer ? footer.getBoundingClientRect().top : Infinity;
      setFooterLift(Math.max(0, Math.round(window.innerHeight - top)));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // nội dung đổi chiều cao (đổi chế độ, tải xong dữ liệu) cũng làm footer dịch chuyển
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', data: null, errorText: '' });
      return undefined;
    }
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('get_contribution_tree', { p_username: username });
      if (!active) return;
      if (error) {
        setState({ status: 'error', data: null, errorText: withDevDetail('Không tải được cây đóng góp. Bạn thử lại sau nha.', error) });
      } else if (!data) {
        setState({ status: 'notfound', data: null, errorText: '' });
      } else {
        setState({ status: 'ready', data, errorText: '' });
      }
    })();
    return () => {
      active = false;
    };
  }, [username]);

  const groups = useMemo(
    () => groupByMonth(state.data?.articles, state.data?.champion_months),
    [state.data],
  );
  const published = useMemo(
    () => groups.flatMap((g) => g.articles).filter((a) => a.status === 'published'),
    [groups],
  );
  const totalStars = published.reduce((sum, a) => sum + a.stars, 0);
  const isOwner = Boolean(state.data?.is_owner);
  const hasUnpublished = groups.some((g) => g.articles.some((a) => a.status !== 'published'));

  const back = (
    <Link className={styles.back} to={`/${username}`}>
      ← Trang cá nhân @{username}
    </Link>
  );

  if (state.status === 'loading') return <div className={styles.notice}>Đang trồng cây…</div>;
  if (state.status === 'unconfigured') {
    return <div className={clsx(styles.notice, styles.noticeError)}>Trang web chưa được cấu hình (thiếu biến môi trường Supabase).</div>;
  }
  if (state.status === 'error') {
    return (
      <>
        {back}
        <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
          {state.errorText}
        </div>
      </>
    );
  }
  if (state.status === 'notfound') {
    return <div className={styles.notice}>Không tìm thấy thành viên @{username}.</div>;
  }

  const empty = groups.length === 0;

  return (
    <div className={styles.page}>
      {back}
      <header className={styles.header}>
        <h1 className={styles.title}>{PAGE_TITLE}</h1>
        <p className={styles.intro}>
          Cảm ơn {state.data.username || username} đã luôn đóng góp và đồng hành cùng MathAlgo · {published.length} bài
          đã đăng · {totalStars} sao
        </p>
        {mode === 'view' && !empty && (
          <ul className={styles.legend}>
            <li>
              <span className={clsx(styles.legendBox, styles.glow_red)} /> Đỏ: tháng đứng hạng 1 Leaderboard (bài nhiều lượt xem nhất)
            </li>
            <li>
              <span className={clsx(styles.legendBox, styles.glow_blue)} /> Xanh biển: bài nhiều sao nhất tháng (từ {GLOW_MIN_STARS} sao)
            </li>
            {isOwner && hasUnpublished && (
              <>
                <li>
                  <span className={clsx(styles.legendBox, styles.card_draft)} /> Nháp (chỉ bạn thấy)
                </li>
                <li>
                  <span className={clsx(styles.legendBox, styles.card_pending)} /> Chờ duyệt
                </li>
                <li>
                  <span className={clsx(styles.legendBox, styles.card_returned)} /> Bị trả về
                </li>
              </>
            )}
          </ul>
        )}
      </header>

      {mode === 'view' &&
        (empty ? (
          <div className={styles.notice}>
            Cây chưa có cành nào. {isOwner ? <Link to="/articles/write">Viết bài đầu tiên</Link> : 'Chưa có bài viết nào.'}
          </div>
        ) : (
          <TreeView groups={groups} joinedAt={state.data.joined_at} mode={colorMode} />
        ))}

      {mode === 'customize' && (
        <TreeCustomize
          username={username}
          articles={published}
          savedLayout={state.data.layout}
          editable={isOwner}
          savedStyle={state.data.tree_style}
          totalStars={totalStars}
          mode={colorMode}
        />
      )}

      {/* góc phải dưới: đổi chế độ */}
      <div className={styles.floating} style={footerLift > 0 ? { bottom: `calc(1.25rem + ${footerLift}px)` } : undefined}>
        <button
          type="button"
          className={styles.floatButton}
          onClick={() => {
            const next = mode === 'view' ? 'customize' : 'view';
            setMode(next);
            if (next === 'customize') track('tree_customize_mode');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}>
          {mode === 'view' ? (isOwner ? 'Customize' : 'Xem tranh cây') : 'View mode'}
        </button>
      </div>
    </div>
  );
}
