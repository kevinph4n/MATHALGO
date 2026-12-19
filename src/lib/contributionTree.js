// cây đóng góp: gom bài theo tháng, chọn bài phát sáng, sắp quả cầu (thuần JS, kg gọi mạng)

const GMT7_MS = 7 * 60 * 60 * 1000;

// glow xanh biển: bài nhiều sao nhất tháng của người đó, nếu có ít nhất từng này sao (đổi ở đây)
export const GLOW_MIN_STARS = 3;

// màu glow (đổi ở đây)
export const GLOW_COLORS = {
  red: '#ff6b6b', // Leaderboard award: tháng hạng 1, bài nhiều lượt xem nhất
  blue: '#4da3ff', // bài nhiều sao nhất tháng
};

// màu quả cầu theo chủ đề (pastel)
export const ORNAMENT_COLORS = {
  announcement: '#f2a98a', // đào
  knowledge: '#ab97f2', // oải hương
  guide: '#7fcaa8', // mint
  experience: '#ecc96a', // bơ
  default: '#94c0ec', // xanh trời
};

const TOPIC_KEYS = {
  'thông báo': 'announcement',
  announcement: 'announcement',
  'kiến thức': 'knowledge',
  knowledge: 'knowledge',
  'hướng dẫn': 'guide',
  guide: 'guide',
  'kinh nghiệm': 'experience',
  experience: 'experience',
};

export function topicColorKey(topic) {
  return TOPIC_KEYS[String(topic ?? '').trim().toLowerCase()] || 'default';
}

// timestamp -> { year, month } giờ Việt Nam
export function vnMonth(value) {
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return null;
  const d = new Date(t + GMT7_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

// kiểu cây theo mùa (tên + đồ treo: đổi chữ ở đây), months: tháng gợi ý (giờ VN)
export const TREE_STYLES = [
  { key: 'default', label: 'Mặc định', tree: 'Cây binary', ornament: 'Quả cầu', months: [] },
  { key: 'spring', label: 'Xuân', tree: 'Hoa đào', ornament: 'Bao lì xì', months: [1, 2, 3] },
  { key: 'summer', label: 'Hạ', tree: 'Phượng', ornament: 'Ve sầu', months: [4, 5, 6, 7] },
  { key: 'autumn', label: 'Thu', tree: 'Lá vàng', ornament: 'Đèn ông sao', months: [8, 9, 10] },
  { key: 'winter', label: 'Đông', tree: 'Cây thông', ornament: 'Quả cầu Noel', months: [11, 12] },
];

export function treeStyleInfo(key) {
  return TREE_STYLES.find((s) => s.key === key) || TREE_STYLES[0];
}

// mùa gợi ý theo tháng hiện tại
export function recommendedStyle() {
  const now = vnMonth(Date.now());
  const found = now && TREE_STYLES.find((s) => s.months.includes(now.month));
  return found ? found.key : 'default';
}

// [{ key, year, month, champion, articles: [...] }] mới nhất trước
// mỗi bài thêm glow: 'red' | 'blue' | null
// championMonths: ['2026-11', ...] tháng người đó hạng 1 leaderboard
export function groupByMonth(articles, championMonths = []) {
  const champions = new Set(Array.isArray(championMonths) ? championMonths : []);
  const groups = new Map();
  for (const article of Array.isArray(articles) ? articles : []) {
    const m = vnMonth(article.date);
    if (!m) continue;
    const key = `${m.year}-${String(m.month).padStart(2, '0')}`;
    if (!groups.has(key)) groups.set(key, { key, year: m.year, month: m.month, articles: [] });
    groups.get(key).articles.push({ ...article, stars: Number(article.stars) || 0, views: Number(article.views) || 0 });
  }

  const list = [...groups.values()].sort((a, b) => (a.key < b.key ? 1 : -1));
  for (const group of list) {
    group.articles.sort((a, b) => new Date(b.date) - new Date(a.date));
    const published = group.articles.filter((a) => a.status === 'published');
    for (const article of group.articles) article.glow = null;

    // xanh biển: nhiều sao nhất tháng (đủ GLOW_MIN_STARS), hoà thì sáng hết
    const topStars = Math.max(0, ...published.map((a) => a.stars));
    if (topStars >= GLOW_MIN_STARS) {
      for (const article of published) if (article.stars === topStars) article.glow = 'blue';
    }

    // đỏ: tháng hạng 1 leaderboard -> 1 bài nhiều lượt xem nhất (hoà: nhiều sao hơn, rồi đăng sớm hơn); đỏ đè xanh
    group.champion = champions.has(group.key);
    if (group.champion && published.length > 0) {
      const best = [...published].sort(
        (a, b) => b.views - a.views || b.stars - a.stars || new Date(a.date) - new Date(b.date),
      )[0];
      best.glow = 'red';
    }
  }
  return list;
}

// số ngẫu nhiên cố định theo chuỗi (cây của 1 người lần nào mở cũng y hệt)
export function seededRandom(seedText) {
  let h = 1779033703 ^ String(seedText).length;
  for (let i = 0; i < String(seedText).length; i += 1) {
    h = Math.imul(h ^ String(seedText).charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  // mulberry32
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// vị trí quả cầu trong tán lá (elip cx, cy, rx, ry; contains(x, y) nếu tán có hình riêng), xa nhau ít nhất 2.3r
// trả về [{ x, y }] sắp từ dưới lên (bài cũ ở dưới, bài mới ở trên)
export function placeOrnaments(count, canopy, seedText) {
  const ok = (x, y) => !canopy.contains || canopy.contains(x, y);
  if (count <= 0) return { radius: 0, points: [] };
  let radius = Math.max(11, Math.min(26, 30 - count * 0.45));

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const rand = seededRandom(`${seedText}:${attempt}`);
    const points = [];
    const minDist = radius * 2.35;
    let tries = 0;
    while (points.length < count && tries < count * 600) {
      tries += 1;
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.86;
      const x = canopy.cx + Math.cos(angle) * dist * canopy.rx;
      const y = canopy.cy + Math.sin(angle) * dist * canopy.ry;
      if (!ok(x, y)) continue;
      if (points.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= minDist * minDist)) points.push({ x, y });
    }
    if (points.length >= count) {
      points.sort((a, b) => b.y - a.y);
      return { radius, points };
    }
    radius *= 0.88;
  }

  // quá nhiều bài: xếp lưới đều trong tán
  const points = [];
  const step = radius * 2.3;
  for (let y = canopy.cy + canopy.ry * 0.8; y > canopy.cy - canopy.ry * 0.8 && points.length < count; y -= step) {
    for (let x = canopy.cx - canopy.rx * 0.8; x < canopy.cx + canopy.rx * 0.8 && points.length < count; x += step) {
      if (((x - canopy.cx) / canopy.rx) ** 2 + ((y - canopy.cy) / canopy.ry) ** 2 <= 0.75 && ok(x, y)) points.push({ x, y });
    }
  }
  return { radius, points };
}

export function monthLabel(group) {
  return `Tháng ${group.month}/${group.year}`;
}
