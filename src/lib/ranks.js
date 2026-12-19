// rank (Codeforces style) from the number of published articles
// đổi mốc / tên rank ở đây; màu nằm trong src/components/Profile/badges.module.css (.rank_<key>)
export const RANKS = [
  { min: 100, key: 'legendary', name: 'Legendary Grandmaster' },
  { min: 50, key: 'grandmaster', name: 'Grandmaster' },
  { min: 30, key: 'master', name: 'Master' },
  { min: 15, key: 'candidate', name: 'Candidate Master' },
  { min: 7, key: 'expert', name: 'Expert' },
  { min: 3, key: 'specialist', name: 'Specialist' },
  { min: 1, key: 'pupil', name: 'Pupil' },
  { min: 0, key: 'newbie', name: 'Newbie' },
];

export function rankFor(count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  return RANKS.find((rank) => n >= rank.min) || RANKS[RANKS.length - 1];
}

// next rank + articles still needed (null at the top)
export function nextRank(count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  const higher = RANKS.filter((rank) => rank.min > n);
  if (higher.length === 0) return null;
  const next = higher[higher.length - 1];
  return { ...next, remaining: next.min - n };
}

// icon in front of each role badge (màu nằm trong badges.module.css: .role_<key>)
// svg 24x24: { paths, fill } (fill = tô đặc, kg fill = nét vẽ)
// dùng svg cho tất cả (kg dùng ký tự ★ ✎ ◆): máy nào cũng thẳng hàng với chữ
export const ROLE_ICONS = {
  admin: { fill: true, paths: ['M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z'] },
  reviewer: { paths: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z', 'm9 12 2 2 4-4'] },
  writer: {
    paths: [
      'M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z',
      'm15 5 4 4',
    ],
  },
  problem_setter: { fill: true, paths: ['M12 3 21 12 12 21 3 12Z'] },
  developer: { paths: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'] },
  media: { paths: ['m3 11 18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'] },
};

// team roles (table user_roles), same values as supabase/roles.sql
export const ROLE_LABELS = {
  admin: 'Admin',
  reviewer: 'Reviewer',
  writer: 'Writer',
  problem_setter: 'Problem Setter',
  developer: 'Developer',
  media: 'Media',
};
