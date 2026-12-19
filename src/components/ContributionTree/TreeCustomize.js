import React, { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { useHistory } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { TREE_STYLES, placeOrnaments, recommendedStyle, treeStyleInfo } from '../../lib/contributionTree';
import TreePicture, {
  DROP_AREA,
  ORNAMENT_R,
  TreeOrnament,
  WRITE_DIGIT_MS,
  WRITE_MS,
  ornamentArea,
  ornamentColor,
} from './TreePicture';
import styles from './styles.module.css';

// ===== chữ: sửa ở đây =====
const GLOW_TEXT = {
  red: 'Hạng 1 Leaderboard tháng',
  blue: 'Nhiều sao nhất tháng',
};

// svg -> png 2x (picture chỉ dùng thuộc tính svg nên giữ nguyên màu)
async function downloadPng(svgEl, filename) {
  const vb = svgEl.viewBox.baseVal;
  const clone = svgEl.cloneNode(true);
  clone.setAttribute('width', String(vb.width * 2));
  clone.setAttribute('height', String(vb.height * 2));
  // bỏ hiệu ứng viết (ảnh tĩnh phải hiện đủ chữ)
  clone.querySelectorAll('style').forEach((el) => el.remove());
  clone.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
  clone.removeAttribute('style');
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' }),
  );
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = vb.width * 2;
    canvas.height = vb.height * 2;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// vị trí tự sắp theo dáng cây: bài cũ ở dưới, bài mới ở trên
function autoLayout(articles, style, username, placeSeed = username) {
  const oldestFirst = [...articles].sort((a, b) => new Date(a.date) - new Date(b.date));
  const { points } = placeOrnaments(oldestFirst.length, ornamentArea(style, username), `${placeSeed}:${style}`);
  const map = {};
  oldestFirst.slice(0, points.length).forEach((a, i) => {
    map[a.id] = { x: points[i].x, y: points[i].y };
  });
  return map;
}

function MiniOrnament({ article, style }) {
  return (
    <svg viewBox="0 0 60 64" width="44" height="47" aria-hidden="true" className={styles.mini}>
      <TreeOrnament
        id={`mini-${article.id}`}
        x={30}
        y={36}
        r={style === 'spring' ? 15 : style === 'autumn' ? 17 : 19}
        style={style}
        color={ornamentColor(article, style)}
        glow={article.glow}
      />
    </svg>
  );
}

// Customize: cây binary bên trái, cột quả cầu bên phải
// chủ cây kéo quả từ cột thả lên cây (hoặc bấm để tự treo), kéo khỏi cây để gỡ, rồi Lưu
// người khác: chỉ xem cây đã sắp, bấm quả để mở bài
export default function TreeCustomize({ username, articles, savedLayout, savedStyle, editable, totalStars, mode }) {
  const history = useHistory();
  const svgRef = useRef(null);
  const [style, setStyle] = useState(savedStyle || 'default');
  const styleInfo = treeStyleInfo(style);
  const suggested = recommendedStyle();

  // hiệu ứng viết chạy 1 lần lúc mở
  const [animate, setAnimate] = useState(
    () => !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  useEffect(() => {
    if (!animate) return undefined;
    const timer = window.setTimeout(() => setAnimate(false), WRITE_MS + WRITE_DIGIT_MS + 300);
    return () => window.clearTimeout(timer);
  }, [animate]);

  const initial = useMemo(() => {
    const ids = new Set(articles.map((a) => String(a.id)));
    const saved = {};
    for (const row of Array.isArray(savedLayout) ? savedLayout : []) {
      if (ids.has(String(row.article_id))) saved[row.article_id] = { x: Number(row.x), y: Number(row.y) };
    }
    // chưa sắp lần nào: tự treo hết cho cây khỏi trống
    return Object.keys(saved).length > 0 ? saved : autoLayout(articles, savedStyle || 'default', username);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articles, savedLayout, username]);

  const [positions, setPositions] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState({ kind: '', text: '' });
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  dragRef.current = drag;
  // vừa kéo xong -> bỏ qua cú click ngay sau đó
  const justDragged = useRef(false);

  useEffect(() => setPositions(initial), [initial]);

  // rời trang khi chưa lưu
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const byId = useMemo(() => Object.fromEntries(articles.map((a) => [String(a.id), a])), [articles]);

  const toSvgPoint = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    return {
      x: Math.min(DROP_AREA.maxX, Math.max(DROP_AREA.minX, p.x)),
      y: Math.min(DROP_AREA.maxY, Math.max(DROP_AREA.minY, p.y)),
    };
  };

  const change = (next) => {
    setPositions(next);
    setDirty(true);
    setMessage({ kind: '', text: '' });
  };

  // chỗ trống đầu tiên (cho thao tác bấm để treo)
  const freeSpot = (current) => {
    const auto = autoLayout(articles, style, username, `${username}:free`);
    const taken = Object.values(current);
    const spot = Object.values(auto).find((p) =>
      taken.every((q) => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 > (ORNAMENT_R * 2.2) ** 2),
    );
    return spot || { x: 500, y: 430 };
  };

  // kéo thả bằng pointer events (chuột + cảm ứng)
  useEffect(() => {
    if (!drag) return undefined;
    const move = (event) => {
      const d = dragRef.current;
      if (!d) return;
      const moved = d.moved || Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 6;
      setDrag({ ...d, x: event.clientX, y: event.clientY, moved, over: Boolean(toSvgPoint(event.clientX, event.clientY)) });
    };
    const up = (event) => {
      const d = dragRef.current;
      setDrag(null);
      if (!d) return;
      // bấm (kg kéo): quả trên cây -> mở bài; quả ở cột -> xử lý ở onClick của dòng
      if (!d.moved) {
        if (d.from === 'tree') history.push(articlePath(d.id));
        return;
      }
      justDragged.current = true;
      setTimeout(() => {
        justDragged.current = false;
      }, 0);
      const p = toSvgPoint(event.clientX, event.clientY);
      if (p) change({ ...positions, [d.id]: p });
      else if (d.from === 'tree') {
        const next = { ...positions };
        delete next[d.id];
        change(next);
      }
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(drag), positions]);

  const startDrag = (event, id, from) => {
    if (!editable || event.button > 0) return;
    event.preventDefault();
    setDrag({ id: String(id), from, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false, over: false });
  };

  const ornaments = Object.entries(positions)
    .filter(([id]) => byId[id])
    .map(([id, p]) => ({ article: byId[id], x: p.x, y: p.y }));

  const renderOrnament = (o) => {
    const id = String(o.article.id);
    const dragging = drag && drag.moved && drag.id === id;
    return (
      <g
        key={id}
        style={{ cursor: editable ? 'grab' : 'pointer' }}
        onPointerDown={editable ? (event) => startDrag(event, id, 'tree') : undefined}
        onClick={editable ? undefined : () => history.push(articlePath(id))}>
        <title>{`${o.article.title} · ${o.article.stars} sao`}</title>
        <TreeOrnament
          id={id}
          x={o.x}
          y={o.y}
          style={style}
          color={ornamentColor(o.article, style)}
          glow={o.article.glow}
          dim={dragging}
        />
      </g>
    );
  };

  // đổi kiểu cây: treo lại các đồ đang treo cho vừa dáng mới + chạy lại hiệu ứng viết
  const chooseStyle = (key) => {
    if (key === style) return;
    setStyle(key);
    const placed = articles.filter((a) => positions[a.id]);
    change(autoLayout(placed, key, username));
    setMessage({ kind: 'ok', text: `Đã đổi sang ${treeStyleInfo(key).tree.toLowerCase()}. Nhớ bấm Lưu cây nha.` });
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setAnimate(true);
  };

  const save = async () => {
    setBusy('save');
    const layout = Object.entries(positions).map(([id, p]) => ({
      article_id: Number(id),
      x: Math.round(p.x * 10) / 10,
      y: Math.round(p.y * 10) / 10,
    }));
    const { error } = await supabase.rpc('save_tree_layout', { p_layout: layout, p_style: style });
    setBusy('');
    if (error) {
      setMessage({ kind: 'error', text: 'Không lưu được cây. Bạn thử lại sau nha.' });
      return;
    }
    setDirty(false);
    setMessage({ kind: 'ok', text: 'Đã lưu cây! Ai vào xem cũng thấy đúng như vậy.' });
    track('tree_saved', { ornaments: layout.length });
  };

  const download = async () => {
    if (!svgRef.current) return;
    setBusy('png');
    try {
      await downloadPng(svgRef.current, `cay-dong-gop-${username}.png`);
      track('tree_downloaded');
    } finally {
      setBusy('');
    }
  };

  const placedCount = ornaments.length;

  return (
    <div className={clsx(styles.customize, !editable && styles.customizeReadonly)}>
      <div className={styles.treeColumn}>
        <div className={styles.toolbar}>
          {editable && (
            <>
              <button type="button" className={styles.toolButton} disabled={Boolean(busy)} onClick={() => change(autoLayout(articles, style, username))}>
                Tự sắp xếp
              </button>
              <button type="button" className={styles.toolButton} disabled={Boolean(busy) || placedCount === 0} onClick={() => change({})}>
                Gỡ hết
              </button>
              <button
                type="button"
                className={clsx(styles.toolButton, styles.toolPrimary)}
                disabled={Boolean(busy) || !dirty}
                onClick={save}>
                {busy === 'save' ? 'Đang lưu…' : dirty ? 'Lưu cây' : 'Đã lưu'}
              </button>
            </>
          )}
          <button type="button" className={styles.toolButton} disabled={Boolean(busy)} onClick={download}>
            {busy === 'png' ? 'Đang tạo ảnh…' : 'Tải ảnh'}
          </button>
        </div>
        {message.text && (
          <div role="status" className={clsx(styles.flash, message.kind === 'error' && styles.flashError)}>
            {message.text}
          </div>
        )}

        <div className={styles.picture}>
          <TreePicture
            ref={svgRef}
            username={username}
            ornaments={ornaments}
            totalArticles={articles.length}
            totalStars={totalStars}
            style={style}
            renderOrnament={renderOrnament}
            dropActive={Boolean(drag && drag.moved)}
            mode={mode}
            animate={animate}
          />
        </div>
      </div>

      {editable && (
        <aside className={styles.panel}>
          {editable && (
            <>
          <h2 className={styles.panelTitle}>Kiểu cây</h2>
          <div className={styles.styleGrid} role="radiogroup" aria-label="Kiểu cây">
            {TREE_STYLES.map((s) => (
              <button
                key={s.key}
                type="button"
                role="radio"
                aria-checked={style === s.key}
                className={clsx(styles.styleOption, styles[`style_${s.key}`], style === s.key && styles.styleActive)}
                onClick={() => chooseStyle(s.key)}>
                <span className={styles.styleSwatch} aria-hidden="true" />
                <span className={styles.styleText}>
                  <strong>{s.label}</strong>
                  <span>{s.tree}</span>
                </span>
                {s.key === suggested && <span className={styles.styleSuggest}>Gợi ý</span>}
              </button>
            ))}
          </div>
            </>
          )}

          <h2 className={clsx(styles.panelTitle, editable && styles.panelTitleGap)}>
            {styleInfo.ornament} <span>{placedCount}/{articles.length}</span>
          </h2>
          <p className={styles.panelHint}>
            Mỗi bài đã đăng là 1 {styleInfo.ornament.toLowerCase()}. <strong>Kéo thả</strong> lên cây (hoặc bấm để tự
            treo), kéo khỏi cây để gỡ. Xong nhớ bấm <strong>Lưu cây</strong>.
          </p>
          <ul className={styles.panelList}>
            {articles.map((article) => {
              const placed = Boolean(positions[article.id]);
              return (
                <li
                  key={article.id}
                  className={clsx(styles.panelItem, placed && styles.panelItemPlaced)}
                  title={placed ? 'Đã treo trên cây' : 'Bấm để tự treo, hoặc kéo quả cầu thả lên cây'}
                  onClick={() => {
                    if (justDragged.current) return;
                    if (!positions[article.id]) change({ ...positions, [article.id]: freeSpot(positions) });
                  }}>
                  {/* tay cầm kéo thả */}
                  <span className={styles.dragHandle} onPointerDown={(event) => startDrag(event, article.id, 'panel')}>
                    <MiniOrnament article={article} style={style} />
                  </span>
                  <span className={styles.panelText}>
                    <span className={styles.panelItemTitle}>{article.title}</span>
                    <span className={styles.panelMeta}>
                      {formatPostedAt(article.date).date} · {article.stars} sao
                      {placed ? ' · đã treo' : ''}
                    </span>
                    {article.glow && (
                      <span className={clsx(styles.glowTag, styles[`glowTag_${article.glow}`])}>{GLOW_TEXT[article.glow]}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>
      )}

      {/* quả cầu đi theo con trỏ khi kéo */}
      {drag && drag.moved && byId[drag.id] && (
        <div className={clsx(styles.ghost, drag.over && styles.ghostOver)} style={{ left: drag.x, top: drag.y }}>
          <MiniOrnament article={byId[drag.id]} style={style} />
        </div>
      )}
    </div>
  );
}
