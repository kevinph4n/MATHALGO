// kỳ của bảng vinh danh (tháng / quý), tính theo giờ Việt Nam

export const FIRST_YEAR = 2026; // kỳ sớm nhất có thể lùi về: tháng 1 / quý 1 của năm này
export const SORTS = ['articles', 'views'];

// { year, month } hiện tại ở Việt Nam
export function nowInVietnam() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month') };
}

export function currentPeriod(type, now) {
  return type === 'quarter'
    ? { type, year: now.year, index: Math.ceil(now.month / 3) }
    : { type: 'month', year: now.year, index: now.month };
}

// số thứ tự để so sánh trước / sau
function order(p) {
  return p.year * 12 + p.index;
}

function maxIndex(type) {
  return type === 'quarter' ? 4 : 12;
}

export function isCurrentOrLater(period, now) {
  return order(period) >= order(currentPeriod(period.type, now));
}

export function isFirst(period) {
  return period.year <= FIRST_YEAR && period.index <= 1;
}

export function shiftPeriod(period, step) {
  const max = maxIndex(period.type);
  let index = period.index + step;
  let year = period.year;
  if (index < 1) {
    index = max;
    year -= 1;
  } else if (index > max) {
    index = 1;
    year += 1;
  }
  return { ...period, year, index };
}

// đổi tháng <-> quý mà vẫn giữ đúng khoảng thời gian đang xem
export function convertPeriod(period, type, now) {
  if (period.type === type) return period;
  if (type === 'quarter') return { type, year: period.year, index: Math.ceil(period.index / 3) };
  const lastMonth = period.index * 3;
  const candidate = { type: 'month', year: period.year, index: lastMonth };
  return isCurrentOrLater(candidate, now) ? currentPeriod('month', now) : candidate;
}

export function periodLabel(period) {
  if (period.type === 'quarter') {
    const first = (period.index - 1) * 3 + 1;
    return `Quý ${period.index}/${period.year} (tháng ${first}–${first + 2})`;
  }
  return `Tháng ${period.index}/${period.year}`;
}

// ?type=quarter&y=2026&n=4&by=views -> { period, sort }, sai / thiếu thì lấy kỳ hiện tại
export function parseLeaderboardQuery(search, now) {
  const params = new URLSearchParams(search || '');
  const type = params.get('type') === 'quarter' ? 'quarter' : 'month';
  const sort = SORTS.includes(params.get('by')) ? params.get('by') : 'articles';
  const year = Number(params.get('y'));
  const index = Number(params.get('n'));
  let period = { type, year, index };
  const valid =
    Number.isInteger(year) &&
    Number.isInteger(index) &&
    year >= FIRST_YEAR &&
    index >= 1 &&
    index <= maxIndex(type) &&
    !(order(period) > order(currentPeriod(type, now)));
  if (!valid) period = currentPeriod(type, now);
  return { period, sort };
}

export function leaderboardQuery(period, sort) {
  const params = new URLSearchParams({ type: period.type, y: String(period.year), n: String(period.index) });
  if (sort !== 'articles') params.set('by', sort);
  return `?${params.toString()}`;
}
