import { formatPostedAt, topicKey } from './articleFormat';

// competitions helpers

// categories, filter order (same values as the db check constraint)
export const CATEGORY_ORDER = [
  'Hackathon',
  'Business Case',
  'Quant',
  'Mathematics Contest',
  'Programming Contest',
  'Startup / Startup Ideation',
];

const CATEGORY_VARIANTS = {
  hackathon: 'hackathon',
  'business case': 'business',
  quant: 'quant',
  'mathematics contest': 'math',
  'programming contest': 'programming',
  'startup / startup ideation': 'startup',
};

// nhãn cũ trong database, chạy competition_categories_logos.sql xong thì không còn gặp nữa
const LEGACY = {
  'competitive programming': 'Programming Contest',
  others: 'Startup / Startup Ideation',
};

export const categoryLabel = (category) => LEGACY[topicKey(category)] || String(category ?? '').trim();

export function categoryVariant(category) {
  return CATEGORY_VARIANTS[topicKey(categoryLabel(category))] || 'default';
}

// số cuộc thi theo từng loại, loại chưa có cuộc nào thì là 0
export function countByCategory(competitions) {
  return Object.fromEntries(CATEGORY_ORDER.map((label) => [label, filterByCategory(competitions, label).length]));
}

// filter by category ('' = all)
export function filterByCategory(competitions, category) {
  const key = topicKey(category);
  if (!key) return competitions || [];
  return (competitions || []).filter((c) => topicKey(categoryLabel(c.category)) === key);
}

// deadline status: open | closed | tba
export function deadlineStatus(deadline, now = Date.now()) {
  const time = new Date(deadline).getTime();
  if (!deadline || Number.isNaN(time)) return 'tba';
  return time < now ? 'closed' : 'open';
}

// pinned, open (soonest deadline), tba (newest), closed (latest deadline)
export function sortCompetitions(competitions, now = Date.now()) {
  const rank = { open: 0, tba: 1, closed: 2 };
  const time = (value) => new Date(value).getTime() || 0;
  return [...(competitions || [])].sort((a, b) => {
    if (Boolean(a.is_pinned) !== Boolean(b.is_pinned)) return a.is_pinned ? -1 : 1;
    const sa = deadlineStatus(a.deadline, now);
    const sb = deadlineStatus(b.deadline, now);
    if (sa !== sb) return rank[sa] - rank[sb];
    if (sa === 'open') return time(a.deadline) - time(b.deadline);
    if (sa === 'closed') return time(b.deadline) - time(a.deadline);
    return time(b.created_at) - time(a.created_at);
  });
}

// 'Còn 5 ngày', chỉ dùng khi còn hạn
export function daysLeft(deadline, now = Date.now()) {
  const days = Math.ceil((new Date(deadline).getTime() - now) / 86400000);
  return days <= 1 ? 'Hạn chót hôm nay' : `Còn ${days} ngày`;
}

// deadline -> { time, date, longDate, iso } in GMT+7
export function formatDeadline(deadline) {
  return deadline ? formatPostedAt(deadline) : null;
}

// files inside static/img only (same rule as the db constraint)
export function safeImagePaths(images) {
  return (Array.isArray(images) ? images : []).filter(
    (path) => typeof path === 'string' && /^img\/[A-Za-z0-9_/.-]+\.(png|jpe?g|webp|gif|svg)$/.test(path) && !path.includes('..'),
  );
}

// https links only
export function safeHttpsUrl(url) {
  return typeof url === 'string' && /^https:\/\/[^\s<>"]+$/.test(url) ? url : null;
}
