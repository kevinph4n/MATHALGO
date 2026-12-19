import React, { forwardRef, useMemo } from 'react';
import { GLOW_COLORS, seededRandom } from '../../lib/contributionTree';
import { ORNAMENT_R, TreeOrnament, ornamentColor } from './ornaments';

// cây "binary": thân, cành, lá / hoa và đồ treo đều làm từ chữ số 0 / 1, vẽ bằng svg
// 5 kiểu: default (cây xanh) | spring (hoa đào) | summer (phượng) | autumn (lá vàng) | winter (cây thông)
// chỉ dùng thuộc tính svg (kg class css) để "Tải ảnh" ra png giữ nguyên màu
// ornaments: [{ article, x, y }] (toạ độ theo khung W x H)

export { ORNAMENT_R, TreeOrnament, ornamentColor };
export const W = 1000;
export const H = 1250;
// vùng được thả đồ treo
export const DROP_AREA = { minX: 70, maxX: 930, minY: 110, maxY: 1060 };

const MONO = "'Space Mono', 'SFMono-Regular', Menlo, Consolas, monospace";
const FONT = "'Inter Tight', 'Inter', 'Helvetica Neue', Arial, sans-serif";
const BARK = ['#6b4a33', '#9a6c49', '#c39465'];

// nền + chữ theo chế độ sáng / tối (đổi ở đây)
// lá kiểu mặc định giống con bướm binary ở trang chủ: tối = mint, sáng = đen
export const PALETTES = {
  dark: {
    bg: ['#0e0f13', '#16141d'],
    leaf: '#a9dcc6',
    leafOpacity: [0.3, 0.55, 0.8, 1],
    fresh: '#ffffff', // chữ số ngay sau "ngòi bút" lúc vẽ
    title: '#ece8e1',
    sub: '#9a96a3',
    brand: '#c9b8ff',
    ground: '#3a3f36',
  },
  light: {
    bg: ['#f6f4f9', '#fdfbf7'],
    leaf: '#000000',
    leafOpacity: [0.2, 0.4, 0.62, 0.88],
    fresh: '#000000',
    title: '#1d1b24',
    sub: '#6c6878',
    brand: '#6d5bd0',
    ground: '#cfc8bb',
  },
};

// màu lá / hoa theo kiểu cây: [màu, tỉ lệ] (tối / sáng), đổi ở đây
const LEAF_COLORS = {
  spring: { dark: [['#f7b6cf', 0.85], ['#ffffff', 0.15]], light: [['#c2185b', 0.8], ['#e57399', 0.2]] },
  summer: { dark: [['#ff7a59', 0.62], ['#ffb347', 0.1], ['#7cc58a', 0.28]], light: [['#d84315', 0.62], ['#ef6c00', 0.1], ['#2e7d32', 0.28]] },
  autumn: { dark: [['#f4a259', 0.55], ['#e76f51', 0.3], ['#f6d365', 0.15]], light: [['#c45a12', 0.55], ['#a63d1a', 0.3], ['#b8860b', 0.15]] },
  winter: { dark: [['#5fae7e', 0.85], ['#a9dcc6', 0.15]], light: [['#1b5e20', 0.85], ['#2e7d32', 0.15]] },
};
const STAR_GOLD = { dark: '#f2c94c', light: '#c99700' };
// lá theo mùa ở chế độ sáng đậm hơn 1 chút cho rõ trên nền kem
const SEASON_LIGHT_OPACITY = [0.42, 0.6, 0.78, 0.95];

// ngôi sao trên đỉnh cây thông
const PINE_STAR = (() => {
  const pts = [];
  for (let k = 0; k < 10; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? 54 : 23;
    pts.push({ x: 500 + Math.cos(a) * rr, y: 134 + Math.sin(a) * rr });
  }
  return pts;
})();
const PINE_STAR_POINTS = PINE_STAR.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

// hiệu ứng "viết" 1 lần: thứ tự đọc (trái -> phải, trên -> dưới), chậm ở đầu và cuối như bướm trang chủ
export const WRITE_MS = 2600;
export const WRITE_DIGIT_MS = 900;

export function writeDelay(i, n) {
  if (n <= 1) return 0;
  return (WRITE_MS * Math.acos(1 - (2 * i) / (n - 1))) / Math.PI;
}

// keyframes đặt trong svg: chữ hiện ra màu "ngòi bút" rồi về màu của nó
export function writeKeyframes(fresh) {
  return `@keyframes ctWrite { from { opacity: 0; fill: ${fresh}; } 12% { opacity: 1; fill: ${fresh}; } }`;
}

const inCircle = (x, y, c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r;

function quadPoint(p0, p1, p2, t) {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
}

// ---------- dáng tán theo kiểu cây ----------
// trả về { layerAt(x, y) -> -1 | 0..3, bounds, limbs: [{x, y}], area: { cx, cy, rx, ry, contains } }

const ROUND = { cx: 500, cy: 430, rx: 340, ry: 265 };
const ROUND_CLUSTERS = [
  [0, -0.8, 0.95], [-0.42, -0.66, 0.9], [0.44, -0.64, 0.92],
  [-0.78, -0.26, 0.9], [0.8, -0.22, 0.9], [-0.22, -0.32, 1], [0.24, -0.34, 1],
  [-0.56, 0.18, 1], [0.58, 0.2, 1], [0, 0.02, 1.05],
  [-0.86, 0.42, 0.78], [0.88, 0.44, 0.78], [-0.32, 0.5, 0.95], [0.34, 0.52, 0.95], [0, 0.74, 0.85],
];

// cây tròn (mặc định + lá vàng)
function roundCanopy(rand) {
  const base = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    base.push({ x: ROUND.cx + Math.cos(a) * ROUND.rx * 0.88, y: ROUND.cy + 10 + Math.sin(a) * ROUND.ry * 0.86, r: 70 + rand() * 18 });
  }
  base.push({ x: ROUND.cx, y: ROUND.cy + 8, r: ROUND.ry * 0.95 });
  base.push({ x: ROUND.cx - 130, y: ROUND.cy, r: ROUND.ry * 0.75 });
  base.push({ x: ROUND.cx + 130, y: ROUND.cy, r: ROUND.ry * 0.75 });
  const mid = [];
  const light = [];
  const limbs = ROUND_CLUSTERS.map(([u, v, size]) => {
    const cx = ROUND.cx + (u + (rand() - 0.5) * 0.08) * ROUND.rx;
    const cy = ROUND.cy + (v + (rand() - 0.5) * 0.08) * ROUND.ry;
    const R = 64 * size;
    mid.push({ x: cx, y: cy, r: R * 0.92 });
    light.push({ x: cx - R * 0.28, y: cy - R * 0.32, r: R * 0.5 });
    return { x: cx, y: cy + R * 0.2 };
  });
  return {
    layerAt: (x, y) => {
      if (light.some((c) => inCircle(x, y, c))) return rand() < 0.35 ? 3 : 2;
      if (mid.some((c) => inCircle(x, y, c))) return 1;
      if (base.some((c) => inCircle(x, y, c))) return 0;
      return -1;
    },
    bounds: { minX: 80, maxX: 920, minY: 90, maxY: 780 },
    limbs,
    area: { cx: ROUND.cx, cy: ROUND.cy, rx: ROUND.rx * 0.95, ry: ROUND.ry * 0.95 },
  };
}

// hoa đào: cành xoè rộng, hoa thành từng chùm nhỏ thưa
function blossomCanopy(rand) {
  const clusters = [];
  const limbs = [];
  const angles = [-162, -136, -110, -70, -44, -18];
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180;
    const len = 300 + rand() * 90;
    for (const t of [0.45, 0.7, 0.95]) {
      const x = 500 + Math.cos(a) * len * t + (rand() - 0.5) * 30;
      const y = 600 + Math.sin(a) * len * t * 1.05 + (rand() - 0.5) * 30;
      clusters.push({ x, y, r: 34 + rand() * 22 });
      clusters.push({ x: x + (rand() - 0.5) * 50, y: y - 15 - rand() * 25, r: 22 + rand() * 14 });
    }
    limbs.push({ x: 500 + Math.cos(a) * len * 0.98, y: 600 + Math.sin(a) * len * 1.0 });
  }
  return {
    layerAt: (x, y) => {
      const hits = clusters.filter((c) => inCircle(x, y, c)).length;
      if (hits === 0) return -1;
      return hits >= 2 ? (rand() < 0.5 ? 3 : 2) : rand() < 0.45 ? 1 : 0;
    },
    bounds: { minX: 60, maxX: 940, minY: 150, maxY: 700 },
    limbs,
    area: {
      cx: 500, cy: 420, rx: 420, ry: 260,
      contains: (x, y) => clusters.some((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= (c.r + 6) ** 2),
    },
  };
}

// phượng: tán dẹt rộng như cái dù
function umbrellaCanopy(rand) {
  const puffs = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = 90 + t * 820;
    const top = 440 - Math.sin(Math.PI * t) * 170;
    puffs.push({ x, y: top + 40, r: 58 + rand() * 22 });
    puffs.push({ x: x + 20, y: top + 110, r: 60 + rand() * 18 });
  }
  const limbs = [];
  for (let i = 0; i < 9; i += 1) limbs.push({ x: 170 + i * 82, y: 470 + (i % 2) * 40 });
  return {
    layerAt: (x, y) => {
      const hits = puffs.filter((c) => inCircle(x, y, c)).length;
      if (hits === 0) return -1;
      return hits >= 3 ? 3 : hits === 2 ? (rand() < 0.5 ? 2 : 1) : rand() < 0.5 ? 1 : 0;
    },
    bounds: { minX: 20, maxX: 990, minY: 200, maxY: 640 },
    limbs,
    area: { cx: 500, cy: 450, rx: 420, ry: 150, contains: (x, y) => puffs.some((c) => inCircle(x, y, c)) },
  };
}

// cây thông: nhiều tầng tam giác, ngôi sao trên đỉnh
const PINE_TIERS = [0, 1, 2, 3, 4].map((i) => ({ top: 170 + i * 140, bottom: 170 + i * 140 + 230, half: 95 + i * 72 }));
function inPine(x, y) {
  return PINE_TIERS.some((t) => y >= t.top && y <= t.bottom && Math.abs(x - 500) <= ((y - t.top) / (t.bottom - t.top)) * t.half);
}
function pineCanopy(rand) {
  return {
    layerAt: (x, y) => {
      if (!inPine(x, y)) return -1;
      // mép tầng sáng hơn
      const tier = PINE_TIERS.filter((t) => y >= t.top && y <= t.bottom).pop();
      const edge = tier ? (tier.bottom - y) / (tier.bottom - tier.top) : 1;
      if (edge < 0.18) return rand() < 0.5 ? 3 : 2;
      return rand() < 0.5 ? 1 : 0;
    },
    bounds: { minX: 80, maxX: 920, minY: 160, maxY: 1000 },
    limbs: [],
    area: { cx: 500, cy: 640, rx: 400, ry: 360, contains: (x, y) => y > 270 && inPine(x, y) && inPine(x, y - 18) },
  };
}

function canopyFor(style, rand) {
  if (style === 'spring') return blossomCanopy(rand);
  if (style === 'summer') return umbrellaCanopy(rand);
  if (style === 'winter') return pineCanopy(rand);
  return roundCanopy(rand);
}

// vùng tự sắp đồ treo theo kiểu cây (dùng chung seed nên khớp với tán đã vẽ)
export function ornamentArea(style, seed) {
  return canopyFor(style, seededRandom(`binary:${style}:${seed}`)).area;
}

// nửa bề ngang thân cây theo y (loe ra ở gốc)
function trunkHalf(y, style) {
  const t = (y - 600) / 490;
  const flare = y > 990 ? ((y - 990) / 100) ** 2 * 95 : 0;
  const scale = style === 'winter' ? 0.7 : 1;
  return (30 + 16 * t) * scale + flare;
}

// màu 1 chữ số lá theo kiểu cây
function pickColor(rand, choices) {
  let x = rand();
  for (const [c, w] of choices) {
    if (x < w) return c;
    x -= w;
  }
  return choices[0][0];
}

// lớp cây tĩnh (không đổi khi kéo thả) -> memo
function buildStaticDigits(seed, style, mode) {
  const rand = seededRandom(`binary:${style}:${seed}`);
  const canopy = canopyFor(style, rand);
  const digit = () => (rand() < 0.5 ? '0' : '1');
  const items = [];

  // thân
  for (let y = 600; y <= 1086; y += 13) {
    const hw = trunkHalf(y, style);
    for (let x = 500 - hw + 5; x <= 500 + hw - 3; x += 10) {
      const edge = Math.min(x - (500 - hw), 500 + hw - x) / hw;
      items.push({ x, y, ch: digit(), bark: edge < 0.25 ? BARK[0] : rand() < 0.5 ? BARK[1] : BARK[2], size: 13 });
    }
  }

  // cành: dòng chữ số theo đường cong từ ngọn thân tới từng chùm
  for (const c of canopy.limbs) {
    const p0 = { x: c.x < 460 ? 480 : c.x > 540 ? 520 : 500, y: 620 };
    const p2 = { x: c.x, y: c.y };
    const p1 = { x: (p0.x + p2.x) / 2 + (p2.x - p0.x) * 0.15, y: (p0.y + p2.y) / 2 + 40 };
    const len = Math.hypot(p2.x - p0.x, p2.y - p0.y);
    const steps = Math.max(4, Math.floor(len / 13));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const p = quadPoint(p0, p1, p2, t);
      const lanes = t < 0.35 ? [-6, 6] : [0];
      for (const off of lanes) items.push({ x: p.x + off, y: p.y, ch: digit(), bark: BARK[1 + (i % 2)], size: 12 });
    }
  }

  // lá / hoa: lưới chữ số trong tán, màu theo lớp
  const colors = LEAF_COLORS[style]?.[mode];
  const { minX, maxX, minY, maxY } = canopy.bounds;
  for (let y = minY; y <= maxY; y += 13) {
    const shift = Math.round(y / 13) % 2 === 0 ? 0 : 5.5;
    for (let x = minX + shift; x <= maxX; x += 11) {
      const layer = canopy.layerAt(x, y);
      if (layer < 0) continue;
      const twinkle = rand() < 0.04 ? { dur: 2 + rand() * 3, begin: rand() * 4 } : null;
      items.push({ x, y, ch: digit(), layer, leaf: colors ? pickColor(rand, colors) : null, size: 13, twinkle });
    }
  }

  // cây thông: ngôi sao vàng trên đỉnh
  if (style === 'winter') {
    const pts = PINE_STAR;
    const inStar = (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
        if (pts[i].y > y !== pts[j].y > y && x < ((pts[j].x - pts[i].x) * (y - pts[i].y)) / (pts[j].y - pts[i].y) + pts[i].x) inside = !inside;
      }
      return inside;
    };
    for (let y = 82; y <= 182; y += 7.5) {
      for (let x = 444; x <= 556; x += 6.5) {
        if (inStar(x, y + 3)) items.push({ x, y: y + 3, ch: digit(), star: STAR_GOLD[mode], size: 9 });
      }
    }
  }

  // thứ tự viết: trên -> dưới, trái -> phải
  items.sort((a, b) => Math.round(a.y) - Math.round(b.y) || a.x - b.x);
  return items;
}

// mode: 'light' | 'dark', style: kiểu cây, animate: chạy hiệu ứng viết 1 lần
// renderOrnament(o): vẽ 1 đồ treo (có thể bọc thêm sự kiện kéo thả), mặc định TreeOrnament
const TreePicture = forwardRef(function TreePicture(
  { username, ornaments, totalArticles, totalStars, renderOrnament, dropActive = false, mode = 'dark', style = 'default', animate = false },
  ref,
) {
  const pal = PALETTES[mode] || PALETTES.dark;

  // lớp cây tĩnh: chỉ tạo lại khi đổi người / kiểu cây / chế độ sáng tối
  const staticLayer = useMemo(() => {
    const digits = buildStaticDigits(username, style, mode === 'light' ? 'light' : 'dark');
    const n = digits.length;
    return (
      <g>
        {digits.map((d, i) => {
          const leafOpacity = (d.leaf && mode === 'light' ? SEASON_LIGHT_OPACITY : pal.leafOpacity)[d.layer] ?? 1;
          const opacity = d.bark ? 0.95 : d.star ? 1 : leafOpacity;
          return (
            <text
              key={i}
              x={d.x.toFixed(1)}
              y={d.y.toFixed(1)}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={d.size}
              fontWeight={d.star ? 700 : undefined}
              fill={d.bark || d.star || d.leaf || pal.leaf}
              opacity={opacity.toFixed(2)}
              style={
                animate
                  ? { animation: `ctWrite ${WRITE_DIGIT_MS}ms ease-out ${writeDelay(i, n).toFixed(0)}ms backwards` }
                  : undefined
              }>
              {d.ch}
              {d.twinkle && (
                <animate
                  attributeName="opacity"
                  values={`${leafOpacity.toFixed(2)};0.12;${leafOpacity.toFixed(2)}`}
                  dur={`${d.twinkle.dur.toFixed(1)}s`}
                  begin={`${(d.twinkle.begin + (animate ? WRITE_MS / 1000 + 1 : 0)).toFixed(1)}s`}
                  repeatCount="indefinite"
                />
              )}
            </text>
          );
        })}
      </g>
    );
  }, [username, style, mode, animate]);

  // đồ treo sáng vẽ sau cùng để nằm trên
  const order = [...ornaments].sort((a, b) => Number(Boolean(a.article.glow)) - Number(Boolean(b.article.glow)));

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label={`Cây đóng góp của ${username}`}
      style={{ display: 'block', touchAction: 'none' }}>
      {animate && <style>{writeKeyframes(pal.fresh)}</style>}
      <defs>
        <linearGradient id="ct-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.bg[0]} />
          <stop offset="1" stopColor={pal.bg[1]} />
        </linearGradient>
        <radialGradient id="ct-shine" cx="0.32" cy="0.28" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.35" />
        </radialGradient>
        {Object.entries(GLOW_COLORS).map(([key, c]) => (
          <radialGradient key={key} id={`ct-glow-${key}`}>
            <stop offset="0" stopColor={c} stopOpacity="0.85" />
            <stop offset="0.45" stopColor={c} stopOpacity="0.35" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      <rect x="0" y="0" width={W} height={H} rx="36" fill="url(#ct-bg)" />
      {dropActive && (
        <rect
          x={DROP_AREA.minX}
          y={DROP_AREA.minY}
          width={DROP_AREA.maxX - DROP_AREA.minX}
          height={DROP_AREA.maxY - DROP_AREA.minY}
          rx="24"
          fill="none"
          stroke="#c9b8ff"
          strokeWidth="2"
          strokeDasharray="10 8"
          opacity="0.6"
        />
      )}

      {/* mặt đất: 1 hàng 0/1 mờ */}
      <text x="500" y="1112" textAnchor="middle" fontFamily={MONO} fontSize="14" fill={pal.ground} letterSpacing="3">
        0101100101110100101101001011010010110100101
      </text>

      {style === 'winter' && (
        <polygon points={PINE_STAR_POINTS} fill={STAR_GOLD[mode]} fillOpacity="0.14" stroke={STAR_GOLD[mode]}
          strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
      )}
      {staticLayer}

      {order.map((o) =>
        renderOrnament ? (
          renderOrnament(o)
        ) : (
          <TreeOrnament
            key={o.article.id}
            id={o.article.id}
            x={o.x}
            y={o.y}
            style={style}
            color={ornamentColor(o.article, style)}
            glow={o.article.glow}
          />
        ),
      )}

      <text x="500" y="1176" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="38" fill={pal.title}>
        {`Cây đóng góp của @${username}`}
      </text>
      <text x="500" y="1216" textAnchor="middle" fontFamily={MONO} fontSize="20" fill={pal.sub}>
        {totalArticles === 0 ? 'chưa có bài viết nào' : `${totalArticles} bài viết · ${totalStars} sao`}
      </text>
      <text x="940" y="70" textAnchor="end" fontFamily={MONO} fontWeight="700" fontSize="20" fill={pal.brand}>
        {'<MathAlgo/>'}
      </text>
    </svg>
  );
});

export default TreePicture;
