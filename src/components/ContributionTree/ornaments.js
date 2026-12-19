import React from 'react';
import { GLOW_COLORS, ORNAMENT_COLORS, seededRandom, topicColorKey } from '../../lib/contributionTree';

// đồ treo trên cây theo mùa, vẽ bằng svg, bên trong có chữ số 0 / 1
// default: quả cầu màu chủ đề | spring: bao lì xì | summer: ve sầu | autumn: đèn ông sao | winter: quả cầu Noel
// chỉ dùng thuộc tính svg (kg class css) để "Tải ảnh" giữ nguyên màu

export const ORNAMENT_R = 24;
const MONO = "'Space Mono', 'SFMono-Regular', Menlo, Consolas, monospace";
const GOLD = '#f2c14e';
const NOEL = ['#c8352b', '#ece6d6', '#d4ae4a'];

function digitRow(rand, n) {
  let text = '';
  for (let i = 0; i < n; i += 1) text += rand() < 0.5 ? '0' : '1';
  return text;
}

// màu chính của đồ treo theo kiểu cây
export function ornamentColor(article, style = 'default') {
  if (style === 'winter') return NOEL[Number(article.id) % NOEL.length];
  return ORNAMENT_COLORS[topicColorKey(article.topic)];
}

function Glow({ x, y, r, glow }) {
  if (!glow) return null;
  return (
    <circle cx={x} cy={y} r={r * 2.2} fill={`url(#ct-glow-${glow})`}>
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2.4s" repeatCount="indefinite" />
    </circle>
  );
}

function Hanger({ x, top }) {
  return <line x1={x} y1={top - 14} x2={x} y2={top} stroke="#cdb57a" strokeWidth="1.6" />;
}

// quả cầu (mặc định + Noel)
function Ball({ id, x, y, r, color, glow }) {
  const rand = seededRandom(`orn:${id}`);
  const rows = [];
  for (let k = -2; k <= 2; k += 1) {
    rows.push(
      <text key={k} x={x} y={y + k * r * 0.42 + r * 0.14} textAnchor="middle" fontFamily={MONO} fontSize={r * 0.42}
        fontWeight="700" fill={color} opacity={k % 2 === 0 ? 1 : 0.55}>
        {digitRow(rand, 8)}
      </text>,
    );
  }
  const glowColor = glow ? GLOW_COLORS[glow] : null;
  return (
    <>
      <Hanger x={x} top={y - r - 3} />
      <rect x={x - r * 0.26} y={y - r - 6} width={r * 0.52} height={r * 0.3} rx="2" fill="#d4ae4a" />
      <clipPath id={`ct-clip-${id}`}>
        <circle cx={x} cy={y} r={r - 1.5} />
      </clipPath>
      <circle cx={x} cy={y} r={r} fill="#15141b" />
      <g clipPath={`url(#ct-clip-${id})`}>{rows}</g>
      <circle cx={x} cy={y} r={r} fill="url(#ct-shine)" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={glowColor || color} strokeWidth={glowColor ? 3 : 2} />
    </>
  );
}

// bao lì xì: chữ nhật ngang đỏ, viền vàng, treo bằng dây
function Lixi({ id, x, y, r, glow }) {
  const rand = seededRandom(`orn:${id}`);
  const w = r * 2.1;
  const h = r * 1.4;
  const glowColor = glow ? GLOW_COLORS[glow] : null;
  return (
    <>
      <Hanger x={x} top={y - h / 2} />
      <clipPath id={`ct-clip-${id}`}>
        <rect x={x - w / 2 + 2} y={y - h / 2 + 2} width={w - 4} height={h - 4} rx="3" />
      </clipPath>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill="#d62828" />
      <g clipPath={`url(#ct-clip-${id})`}>
        {[-1, 1].map((k) => (
          <text key={k} x={x} y={y + k * h * 0.28 + r * 0.13} textAnchor="middle" fontFamily={MONO} fontSize={r * 0.36}
            fontWeight="700" fill={GOLD} opacity="0.75">
            {digitRow(rand, 10)}
          </text>
        ))}
      </g>
      {/* dải vàng + con dấu tròn giữa bao */}
      <rect x={x - w / 2} y={y - r * 0.09} width={w} height={r * 0.18} fill={GOLD} opacity="0.9" />
      <circle cx={x} cy={y} r={r * 0.3} fill="#d62828" stroke={GOLD} strokeWidth="2" />
      <text x={x} y={y + r * 0.13} textAnchor="middle" fontFamily={MONO} fontSize={r * 0.36} fontWeight="700" fill={GOLD}>
        1
      </text>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill="url(#ct-shine)" opacity="0.6" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill="none" stroke={glowColor || GOLD}
        strokeWidth={glowColor ? 3 : 1.6} />
    </>
  );
}

// ve sầu: bám trên cành (kg dây), nhìn từ trên xuống
// đầu to 2 mắt lồi, 2 cánh trong dài chụm thành mái nhà, gân cánh là chữ số
function Cicada({ id, x, y, r, color, glow }) {
  const rand = seededRandom(`orn:${id}`);
  const glowColor = glow ? GLOW_COLORS[glow] : null;
  // cánh: giọt nước dài, gốc ở vai, đuôi chụm phía dưới
  const wingPath = (dir) => {
    const sx = x + dir * r * 0.18;
    const sy = y - r * 0.42;
    const tx = x + dir * r * 0.12;
    const ty = y + r * 1.25;
    return `M ${sx} ${sy} C ${x + dir * r * 0.95} ${y - r * 0.5}, ${x + dir * r * 0.9} ${y + r * 0.7}, ${tx} ${ty} C ${x + dir * r * 0.32} ${y + r * 0.6}, ${x + dir * r * 0.22} ${y}, ${sx} ${sy} Z`;
  };
  const wing = (dir) => (
    <g key={dir}>
      <clipPath id={`ct-clip-${id}-${dir}`}>
        <path d={wingPath(dir)} />
      </clipPath>
      <path d={wingPath(dir)} fill="#e9f6ef" opacity="0.22" />
      <g clipPath={`url(#ct-clip-${id}-${dir})`}>
        {[-1, 0, 1, 2].map((k) => (
          <text key={k} x={x + dir * r * 0.5} y={y + k * r * 0.42 + r * 0.05} textAnchor="middle" fontFamily={MONO}
            fontSize={r * 0.3} fontWeight="700" fill={color} opacity="0.9">
            {digitRow(rand, 4)}
          </text>
        ))}
      </g>
      <path d={wingPath(dir)} fill="none" stroke={glowColor || color} strokeWidth={glowColor ? 2.4 : 1.3} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      {/* thân (lộ ra giữa 2 cánh) */}
      <ellipse cx={x} cy={y + r * 0.25} rx={r * 0.26} ry={r * 0.78} fill="#4a3826" />
      {[0.15, 0.42, 0.69].map((t) => (
        <line key={t} x1={x - r * 0.2} y1={y + r * t} x2={x + r * 0.2} y2={y + r * t} stroke="#2b2117" strokeWidth="1.1" />
      ))}
      {[-1, 1].map(wing)}
      {/* ngực + đầu + 2 mắt lồi */}
      <ellipse cx={x} cy={y - r * 0.45} rx={r * 0.36} ry={r * 0.24} fill="#5c4630" />
      <ellipse cx={x} cy={y - r * 0.74} rx={r * 0.32} ry={r * 0.16} fill="#6b5238" />
      <circle cx={x - r * 0.38} cy={y - r * 0.76} r={r * 0.12} fill="#2a2630" stroke="#8a7a5c" strokeWidth="0.8" />
      <circle cx={x + r * 0.38} cy={y - r * 0.76} r={r * 0.12} fill="#2a2630" stroke="#8a7a5c" strokeWidth="0.8" />
    </>
  );
}

// đèn ông sao: ngôi sao 5 cánh đỏ, viền vàng, tua rua 2 cánh dưới
function StarLantern({ id, x, y, r, glow }) {
  const rand = seededRandom(`orn:${id}`);
  const R = r * 1.2;
  const inner = R * 0.46;
  const pts = [];
  for (let k = 0; k < 10; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? R : inner;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  const star = pts.join(' ');
  const glowColor = glow ? GLOW_COLORS[glow] : null;
  const tip = (k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    return { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R };
  };
  return (
    <>
      <Hanger x={x} top={y - R} />
      {/* tua rua */}
      {[2, 3].map((k) => {
        const t = tip(k);
        return [-3, 0, 3].map((o) => (
          <line key={`${k}${o}`} x1={t.x} y1={t.y} x2={t.x + o} y2={t.y + r * 0.7} stroke={GOLD} strokeWidth="1.2" opacity="0.85" />
        ));
      })}
      <clipPath id={`ct-clip-${id}`}>
        <polygon points={star} />
      </clipPath>
      <polygon points={star} fill="#e63946" />
      <g clipPath={`url(#ct-clip-${id})`}>
        {[-2, -1, 0, 1, 2].map((k) => (
          <text key={k} x={x} y={y + k * r * 0.4 + r * 0.13} textAnchor="middle" fontFamily={MONO} fontSize={r * 0.36}
            fontWeight="700" fill="#ffe08a" opacity={k % 2 === 0 ? 0.95 : 0.6}>
            {digitRow(rand, 9)}
          </text>
        ))}
      </g>
      <polygon points={star} fill="url(#ct-shine)" opacity="0.5" />
      <polygon points={star} fill="none" stroke={glowColor || GOLD} strokeWidth={glowColor ? 3 : 1.8} strokeLinejoin="round" />
    </>
  );
}

// 1 đồ treo theo kiểu cây
export function TreeOrnament({ id, x, y, r = ORNAMENT_R, style = 'default', color, glow, dim = false }) {
  let shape;
  if (style === 'spring') shape = <Lixi id={id} x={x} y={y} r={r} glow={glow} />;
  else if (style === 'summer') shape = <Cicada id={id} x={x} y={y} r={r} color={color} glow={glow} />;
  else if (style === 'autumn') shape = <StarLantern id={id} x={x} y={y} r={r} glow={glow} />;
  else shape = <Ball id={id} x={x} y={y} r={r} color={color} glow={glow} />;
  return (
    <g opacity={dim ? 0.35 : 1}>
      <Glow x={x} y={y} r={r} glow={glow} />
      {shape}
    </g>
  );
}
