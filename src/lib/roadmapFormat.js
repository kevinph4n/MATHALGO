// roadmap helpers (same rules as supabase/roadmaps.sql)

// columns: 0-1 beginner | 1-2 intermediate | 2-3 advanced | 3-4 professional
export const STAGES = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
export const SCALE_MAX = STAGES.length;

// rows, top to bottom
export const PRIORITIES = [
  { key: 'high', label: 'Ưu tiên cao' },
  { key: 'medium', label: 'Ưu tiên vừa' },
  { key: 'low', label: 'Ưu tiên thấp' },
];

// tag next to each learning link (roadmap_resources.cost), null = no tag
// đổi chữ hiển thị ở đây, vd { free: 'Miễn phí', paid: 'Trả phí' }
export const COSTS = {
  free: 'Free',
  paid: 'Paid',
};

// links of one bar, in sort_order
export function sortResources(resources) {
  return [...(resources || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.id - b.id);
}

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// ?track=data-science -> 'data-science' (null if missing / invalid)
export function parseTrack(search) {
  const raw = new URLSearchParams(search || '').get('track');
  return raw && raw.length <= 60 && SLUG_RE.test(raw) ? raw : null;
}

const clamp = (value) => Math.min(SCALE_MAX, Math.max(0, Number(value) || 0));

// position on the 0-4 scale -> css percent
export function toPercent(value) {
  return (clamp(value) / SCALE_MAX) * 100;
}

// bars that overlap go to separate lanes (greedy, sorted by start)
export function packLanes(items) {
  const laneEnds = [];
  const sorted = [...(items || [])].sort(
    (a, b) => clamp(a.start_at) - clamp(b.start_at) || (a.sort_order || 0) - (b.sort_order || 0) || a.id - b.id,
  );
  const placed = sorted.map((item) => {
    const start = clamp(item.start_at);
    let lane = laneEnds.findIndex((end) => end <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = clamp(item.end_at);
    return { ...item, lane };
  });
  return { items: placed, laneCount: Math.max(1, laneEnds.length) };
}

// { high: { items, laneCount }, medium: ..., low: ... }
export function buildRows(items) {
  const rows = {};
  for (const { key } of PRIORITIES) {
    rows[key] = packLanes((items || []).filter((item) => item.priority === key));
  }
  return rows;
}

// 0.5 -> 1.75 => 'Beginner → Intermediate'
export function stageRange(start, end) {
  const first = Math.min(SCALE_MAX - 1, Math.floor(clamp(start)));
  const last = Math.max(first, Math.min(SCALE_MAX - 1, Math.ceil(clamp(end)) - 1));
  return first === last ? STAGES[first] : `${STAGES[first]} → ${STAGES[last]}`;
}

// https://... or an internal path like /professional-documents/... (blocks javascript: and //other-site)
export function safeResourceUrl(url) {
  if (typeof url !== 'string') return null;
  if (/^https:\/\/[^\s<>"]+$/.test(url)) return url;
  if (/^\/(?!\/)[A-Za-z0-9_./#?=&%-]*$/.test(url)) return url;
  return null;
}

export function isInternalUrl(url) {
  return typeof url === 'string' && url.startsWith('/') && !url.startsWith('//');
}
