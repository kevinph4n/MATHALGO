import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { STATUS_LABELS } from '../../lib/articleWorkflow';
import { GLOW_COLORS, ORNAMENT_COLORS, monthLabel, seededRandom, topicColorKey } from '../../lib/contributionTree';
import { PALETTES, WRITE_DIGIT_MS, WRITE_MS, writeDelay, writeKeyframes } from './TreePicture';
import styles from './styles.module.css';

// view mode: thân cây chạy dọc, mỗi tháng 1 tầng, mỗi bài 1 ô (trái / phải xen kẽ) nối vào thân bằng cành
// cây vẽ bằng chữ số 0 / 1 (giống tranh Customize), thân nâu, lá theo màu bướm trang chủ
// vẽ sau khi đo vị trí các ô (tự vẽ lại khi đổi kích thước màn hình), hiệu ứng "viết" chạy 1 lần lúc mở

// nhãn glow trên ô (đổi chữ ở đây)
const GLOW_BADGE = {
  red: 'Hạng 1 Leaderboard tháng',
  blue: 'Nhiều sao nhất tháng',
};

const BARK = ['#6b4a33', '#9a6c49', '#c39465'];
const MONO = "'Space Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

function trunkHalfWidth(y, top, bottom, narrow) {
  const t = Math.max(0, Math.min(1, bottom > top ? (y - top) / (bottom - top) : 0));
  return narrow ? 6 + 4 * t : 12 + 12 * t;
}

function trunkX(baseX, y, narrow) {
  return baseX + Math.sin(y / 95) * (narrow ? 2.5 : 6);
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

// toàn bộ chữ số của cây (thứ tự đọc)
function buildDigits(geo) {
  const rand = seededRandom(`view:${Math.round(geo.w)}:${Math.round(geo.h)}`);
  const digit = () => (rand() < 0.5 ? '0' : '1');
  const items = [];
  const { narrow } = geo;
  // ngọn cây nằm trong khoảng trống phía trên (crownSpace trong css)
  const top = narrow ? 104 : 172;
  const bottom = geo.rootTop - 22;
  const size = narrow ? 10 : 12;
  const dx = narrow ? 7 : 9;
  const dy = narrow ? 11 : 13;

  // ngọn: chùm lá hình tròn ghép lại
  const R = narrow ? 30 : 80;
  // điện thoại: thân sát mép trái -> đẩy ngọn vào trong cho khỏi bị cắt
  const crownX = Math.max(trunkX(geo.baseX, top, narrow), R * 1.35 + 2);
  const crown = [
    [0, 0, 1], [-0.95, 0.35, 0.72], [0.95, 0.35, 0.72], [-0.55, -0.45, 0.75], [0.55, -0.45, 0.75], [0, -0.75, 0.65],
  ].map(([u, v, s]) => ({ x: crownX + u * R, y: top - (narrow ? 40 : 52) + v * R, r: R * s }));
  const inner = crown.slice(0, 4).map((c) => ({ x: c.x - c.r * 0.25, y: c.y - c.r * 0.3, r: c.r * 0.55 }));
  const minY = Math.min(...crown.map((c) => c.y - c.r));
  const maxY = Math.max(...crown.map((c) => c.y + c.r));
  for (let y = minY; y <= maxY; y += dy) {
    for (let x = crownX - R * 2; x <= crownX + R * 2; x += dx) {
      const inCrown = crown.some((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r);
      if (!inCrown) continue;
      const light = inner.some((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r);
      items.push({ x, y, ch: digit(), layer: light ? (rand() < 0.4 ? 3 : 2) : rand() < 0.5 ? 0 : 1, size });
    }
  }

  // thân
  for (let y = top; y <= bottom; y += dy) {
    const cx = trunkX(geo.baseX, y, narrow);
    const hw = trunkHalfWidth(y, top, bottom, narrow);
    for (let x = cx - hw + dx / 2; x <= cx + hw - dx / 3; x += dx) {
      const edge = Math.min(x - (cx - hw), cx + hw - x) / hw;
      items.push({ x, y, ch: digit(), bark: edge < 0.3 ? BARK[0] : rand() < 0.5 ? BARK[1] : BARK[2], size });
    }
  }

  // cành tới từng ô + vài chữ số "lá" ở giữa cành (glow: màu glow)
  for (const b of geo.branches) {
    const x = trunkX(geo.baseX, b.y + 14, narrow);
    const dir = b.side === 'left' ? -1 : 1;
    const p0 = { x: x + dir * trunkHalfWidth(b.y, top, bottom, narrow) * 0.7, y: b.y + (narrow ? 6 : 16) };
    const p3 = { x: b.edgeX - dir * 4, y: b.y };
    const p1 = { x: p0.x + dir * (narrow ? 4 : 30), y: b.y + (narrow ? 5 : 8) };
    const p2 = { x: p3.x - dir * (narrow ? 4 : 36), y: b.y };
    const len = Math.abs(p3.x - p0.x) + 10;
    const steps = Math.max(2, Math.floor(len / dx));
    for (let i = 0; i <= steps; i += 1) {
      const p = cubicPoint(p0, p1, p2, p3, i / steps);
      items.push({ x: p.x, y: p.y + size / 3, ch: digit(), bark: BARK[1 + (i % 2)], size: size - 1 });
    }
    if (!narrow) {
      const mid = cubicPoint(p0, p1, p2, p3, 0.5);
      for (const [ox, oy] of [[-6, -9], [3, -11], [10, -8]]) {
        items.push({ x: mid.x + ox * dir, y: mid.y + oy, ch: digit(), layer: 3, glow: b.glow, size: size - 1 });
      }
    }
  }

  // rễ
  for (const dir of [-1, 1]) {
    const p0 = { x: geo.baseX + dir * 6, y: bottom - 4 };
    const p3 = { x: geo.baseX + dir * (narrow ? 26 : 64), y: bottom + 14 };
    const p1 = { x: geo.baseX + dir * 20, y: bottom + 6 };
    const p2 = { x: geo.baseX + dir * 34, y: bottom + 11 };
    for (let i = 0; i <= 6; i += 1) {
      const p = cubicPoint(p0, p1, p2, p3, i / 6);
      items.push({ x: p.x, y: p.y + 4, ch: digit(), bark: BARK[0], size: size - 1 });
    }
  }

  items.sort((a, b) => Math.round(a.y / 4) - Math.round(b.y / 4) || a.x - b.x);
  return items;
}

function TreeCard({ article, side }) {
  const posted = formatPostedAt(article.date);
  const published = article.status === 'published';
  const color = ORNAMENT_COLORS[topicColorKey(article.topic)];
  return (
    <Link
      to={articlePath(article.id)}
      data-tree-card={side}
      data-glow={article.glow || undefined}
      className={clsx(styles.card, styles[`card_${article.status}`], article.glow && styles[`glow_${article.glow}`])}>
      <span className={styles.cardDot} style={{ background: color }} aria-hidden="true" />
      <span className={styles.cardBody}>
        <span className={styles.cardTitle}>{article.title}</span>
        <span className={styles.cardMeta}>
          {posted.date}
          {published ? (
            <span className={styles.cardStars}>{article.stars} sao</span>
          ) : (
            <span className={styles.cardStatus}>{STATUS_LABELS[article.status]}</span>
          )}
          {article.glow && (
            <span className={clsx(styles.cardBadge, styles[`badge_${article.glow}`])}>{GLOW_BADGE[article.glow]}</span>
          )}
        </span>
      </span>
    </Link>
  );
}

// mode: 'light' | 'dark'
export default function TreeView({ groups, joinedAt, mode = 'dark' }) {
  const wrapRef = useRef(null);
  const [geo, setGeo] = useState(null);
  const pal = PALETTES[mode] || PALETTES.dark;

  // hiệu ứng viết chạy 1 lần lúc mở trang
  const [animate, setAnimate] = useState(
    () => !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  useEffect(() => {
    if (!animate || !geo) return undefined;
    const timer = window.setTimeout(() => setAnimate(false), WRITE_MS + WRITE_DIGIT_MS + 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(geo)]);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const box = wrap.getBoundingClientRect();
    const narrow = box.width < 700;
    const anchor = wrap.querySelector('[data-tree-anchor]');
    const a = anchor ? anchor.getBoundingClientRect() : null;
    const baseX = a ? a.left - box.left + a.width / 2 : box.width / 2;
    const branches = [...wrap.querySelectorAll('[data-tree-card]')].map((el) => {
      const r = el.getBoundingClientRect();
      // bên nào của thân cây (điện thoại: mọi ô đều bên phải)
      const side = (r.left + r.right) / 2 - box.left < baseX ? 'left' : 'right';
      return {
        side,
        y: r.top - box.top + Math.min(r.height / 2, 34),
        edgeX: side === 'left' ? r.right - box.left : r.left - box.left,
        glow: el.getAttribute('data-glow') || null,
      };
    });
    const rootEl = wrap.querySelector('[data-tree-root]');
    const rootTop = rootEl ? rootEl.getBoundingClientRect().top - box.top : box.height - 40;
    setGeo({ w: box.width, h: box.height, baseX, narrow, branches, rootTop });
  }, []);

  useEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    // fonts load late -> card heights change
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure, groups]);

  const digits = useMemo(() => (geo ? buildDigits(geo) : []), [geo]);

  const joined = joinedAt ? formatPostedAt(joinedAt) : null;
  const n = digits.length;

  return (
    <div ref={wrapRef} className={styles.treeView}>
      {geo && (
        <svg className={styles.treeSvg} width={geo.w} height={geo.h} aria-hidden="true">
          {animate && <style>{writeKeyframes(pal.fresh)}</style>}
          {digits.map((d, i) => (
            <text
              key={i}
              x={d.x.toFixed(1)}
              y={d.y.toFixed(1)}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={d.size}
              fill={d.bark || (d.glow ? GLOW_COLORS[d.glow] : pal.leaf)}
              opacity={d.bark ? 0.95 : d.glow ? 1 : pal.leafOpacity[d.layer]}
              style={
                animate
                  ? { animation: `ctWrite ${WRITE_DIGIT_MS}ms ease-out ${writeDelay(i, n).toFixed(0)}ms backwards` }
                  : undefined
              }>
              {d.ch}
            </text>
          ))}
        </svg>
      )}
      <div className={styles.crownSpace} />

      {groups.map((group, gi) => (
        <section key={group.key} className={styles.month}>
          <div className={styles.monthRow}>
            {/* điểm neo: tâm thân cây (đo để vẽ) */}
            {gi === 0 && <span className={styles.lane} data-tree-anchor aria-hidden="true" />}
            <span className={styles.monthLabel} data-tree-month>
              {monthLabel(group)} · {group.articles.length} bài
            </span>
          </div>
          {group.articles.map((article, i) => {
            const side = i % 2 === 0 ? 'left' : 'right';
            return (
              <div key={article.id} className={clsx(styles.cardRow, styles[`cardRow_${side}`])}>
                <TreeCard article={article} side={side} />
              </div>
            );
          })}
        </section>
      ))}

      <div className={styles.rootRow}>
        <span className={styles.rootLabel} data-tree-root>
          Gốc cây: tham gia MathAlgo {joined ? `tháng ${joined.date.slice(3)}` : ''}
        </span>
      </div>
    </div>
  );
}
