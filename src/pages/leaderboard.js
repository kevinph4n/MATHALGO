import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useHistory, useLocation } from '@docusaurus/router';
import { supabase } from '../supabaseClient';
import { withDevDetail } from '../lib/devError';
import {
  convertPeriod,
  isCurrentOrLater,
  isFirst,
  leaderboardQuery,
  nowInVietnam,
  parseLeaderboardQuery,
  periodLabel,
  shiftPeriod,
} from '../lib/leaderboardPeriod';
import Avatar from '../components/Profile/Avatar';
import Badges from '../components/Profile/Badges';
import styles from '../components/Leaderboard/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Bảng vinh danh';
const INTRO = 'Những cây bút nổi bật của MathAlgo, tính theo bài đã đăng trong từng tháng hoặc từng quý.';
const FOOTNOTE =
  'Hiện top 6, bằng điểm thì đồng hạng. Bảng chỉ hiện thành viên đã đặt username (có trang cá nhân).';
// câu này chỉ hiện khi SHOW_VIEWS = true
const VIEWS_NOTE = 'Lượt xem được tính bằng tổng lượt xem hiện tại của các bài đăng trong kỳ.';

// ===== lượt xem: đang tạm ẩn (đổi thành true để hiện lại nút "Nhiều lượt xem nhất" + số lượt xem) =====
const SHOW_VIEWS = false;

const TYPES = [
  { key: 'month', label: 'Theo tháng' },
  { key: 'quarter', label: 'Theo quý' },
];
const SORT_OPTIONS = [
  { key: 'articles', label: 'Nhiều bài nhất' },
  { key: 'views', label: 'Nhiều lượt xem nhất' },
];

const formatNumber = (n) => Number(n || 0).toLocaleString('vi-VN');

// màu huy chương theo hạng: 1 vàng, 2 bạc, 3 đồng, còn lại màu thường
const placeClass = (position) => styles[`place${position <= 3 ? position : 'Other'}`];

// điểm chính (số to) + điểm phụ (chữ nhỏ)
function Score({ row, sort, className }) {
  const main = sort === 'views' ? { n: row.views, unit: 'lượt xem' } : { n: row.articles, unit: 'bài' };
  const sub = sort === 'views' ? `${formatNumber(row.articles)} bài` : `${formatNumber(row.views)} lượt xem`;
  if (!SHOW_VIEWS) {
    return (
      <div className={className}>
        <div className={styles.scoreMain}>
          {formatNumber(row.articles)} <span className={styles.scoreUnit}>bài</span>
        </div>
      </div>
    );
  }
  return (
    <div className={className}>
      <div className={styles.scoreMain}>
        {formatNumber(main.n)} <span className={styles.scoreUnit}>{main.unit}</span>
      </div>
      <div className={styles.scoreSub}>{sub}</div>
    </div>
  );
}

// slot: 0 = giữa (cao nhất), 1 = trái, 2 = phải
const SLOT_CLASS = ['slotCenter', 'slotLeft', 'slotRight'];

function PodiumCard({ row, sort, slot }) {
  const name = row.name || row.username;
  return (
    <Link
      to={`/${row.username}`}
      className={clsx(styles.podiumCard, styles[SLOT_CLASS[slot]], placeClass(row.position))}>
      <span className={clsx(styles.medal, styles.medalBig)}>{row.position}</span>
      <Avatar src={row.avatar_url} name={name} size={slot === 0 ? 80 : 64} />
      <div className={styles.podiumName}>{name}</div>
      <div className={styles.handle}>@{row.username}</div>
      <div className={styles.badgesWrap}>
        <Badges roles={[]} articlesCount={row.total_articles} />
      </div>
      <Score row={row} sort={sort} className={styles.podiumScore} />
    </Link>
  );
}

function ListRow({ row, sort }) {
  const name = row.name || row.username;
  return (
    <li>
      <Link to={`/${row.username}`} className={clsx(styles.rowLink, placeClass(row.position))}>
        <span className={styles.medal}>{row.position}</span>
        <Avatar src={row.avatar_url} name={name} size={44} />
        <div className={styles.who}>
          <div className={styles.rowName}>{name}</div>
          <div className={styles.handle}>@{row.username}</div>
        </div>
        <Score row={row} sort={sort} className={styles.rowScore} />
      </Link>
    </li>
  );
}

// /leaderboard?type=month&y=2026&n=11&by=views
export default function Leaderboard() {
  const location = useLocation();
  const history = useHistory();

  // "bây giờ" chỉ tính trên trình duyệt (kg dùng giờ lúc build web)
  const [now, setNow] = useState(null);
  useEffect(() => setNow(nowInVietnam()), []);

  const parsed = now ? parseLeaderboardQuery(location.search, now) : { period: null, sort: 'articles' };
  const period = parsed.period;
  const sort = SHOW_VIEWS ? parsed.sort : 'articles';
  const periodKey = period ? `${period.type}-${period.year}-${period.index}-${sort}` : '';

  // status: 'loading' | 'ready' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', rows: [], errorText: '' });

  useEffect(() => {
    if (!period) return undefined;
    if (!supabase) {
      setState({ status: 'unconfigured', rows: [], errorText: '' });
      return undefined;
    }
    let active = true;
    setState((prev) => ({ ...prev, status: 'loading' }));

    (async () => {
      const { data, error } = await supabase.rpc('get_leaderboard', {
        p_period: period.type,
        p_year: period.year,
        p_index: period.index,
        p_sort: sort,
      });
      if (!active) return;
      if (error) {
        setState({
          status: 'error',
          rows: [],
          errorText: withDevDetail('Không tải được bảng vinh danh. Bạn thử lại sau nha.', error),
        });
      } else {
        setState({ status: 'ready', rows: Array.isArray(data) ? data : [], errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodKey]);

  const go = (nextPeriod, nextSort) => {
    history.replace({ pathname: location.pathname, search: leaderboardQuery(nextPeriod, nextSort) });
  };

  // 3 người đầu lên bục (2 · 1 · 3), tối đa 3 người còn lại xếp hàng dưới
  // bằng điểm thì cùng số hạng (vd 1 · 1 · 1 rồi 4)
  const top = state.rows.slice(0, 3);
  const rest = state.rows.slice(3, 6);

  return (
    <Layout title={PAGE_TITLE} description="Bảng vinh danh thành viên đóng góp bài viết cho MathAlgo theo tháng và theo quý">
      <main className={styles.page}>
        <h1 className={styles.title}>{PAGE_TITLE}</h1>
        <p className={styles.intro}>{INTRO}</p>

        {period && (
          <div className={styles.controls}>
            <div className={styles.segment} role="group" aria-label="Chọn kỳ">
              {TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={period.type === t.key}
                  className={clsx(styles.segmentButton, period.type === t.key && styles.segmentActive)}
                  onClick={() => go(convertPeriod(period, t.key, now), sort)}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className={styles.periodNav}>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Kỳ trước"
                disabled={isFirst(period)}
                onClick={() => go(shiftPeriod(period, -1), sort)}>
                ‹
              </button>
              <span className={styles.periodLabel}>{periodLabel(period)}</span>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Kỳ sau"
                disabled={isCurrentOrLater(period, now)}
                onClick={() => go(shiftPeriod(period, 1), sort)}>
                ›
              </button>
            </div>

            {SHOW_VIEWS && (
              <div className={styles.segment} role="group" aria-label="Xếp theo">
                {SORT_OPTIONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={sort === s.key}
                    className={clsx(styles.segmentButton, sort === s.key && styles.segmentActive)}
                    onClick={() => go(period, s.key)}>
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {state.status === 'loading' && <div className={styles.notice}>Đang tải…</div>}

        {state.status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {state.errorText}
          </div>
        )}

        {state.status === 'ready' && state.rows.length === 0 && (
          <div className={styles.notice}>
            Chưa có bài nào được đăng trong {period ? periodLabel(period).toLowerCase() : 'kỳ này'}.{' '}
            <Link to="/articles">Xem các bài viết</Link>
          </div>
        )}

        {state.status === 'ready' && state.rows.length > 0 && (
          <>
            <div className={styles.podium}>
              {top.map((row, i) => (
                <PodiumCard key={row.username} row={row} sort={sort} slot={i} />
              ))}
            </div>
            {rest.length > 0 && (
              <ol className={styles.list}>
                {rest.map((row) => (
                  <ListRow key={row.username} row={row} sort={sort} />
                ))}
              </ol>
            )}
            <p className={styles.footnote}>{[FOOTNOTE, SHOW_VIEWS && VIEWS_NOTE].filter(Boolean).join(' ')}</p>
          </>
        )}
      </main>
    </Layout>
  );
}
