import { formatPostedAt, topicKey } from './articleFormat';

// competitions helpers

// categories, filter order (same values as the db check constraint)
export const CATEGORY_ORDER = ['Hackathon', 'Competitive Programming', 'Others'];

const CATEGORY_VARIANTS = {
  hackathon: 'hackathon',
  'competitive programming': 'cp',
  others: 'others',
};

// category style: hackathon | cp | others
export function categoryVariant(category) {
  return CATEGORY_VARIANTS[topicKey(category)] || 'others';
}

// categories present in the list, CATEGORY_ORDER first
export function collectCategories(competitions) {
  const present = new Set((competitions || []).map((c) => topicKey(c.category)));
  return CATEGORY_ORDER.filter((label) => present.has(topicKey(label)));
}

// filter by category ('' = all)
export function filterByCategory(competitions, category) {
  const key = topicKey(category);
  if (!key) return competitions || [];
  return (competitions || []).filter((c) => topicKey(c.category) === key);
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
