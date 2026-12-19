// username rules (same as profiles_projects.sql)

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$/;

export const RESERVED_USERNAMES = new Set([
  'about', 'admin', 'api', 'articles', 'assets', 'auth', 'blog', 'competition', 'competitions', 'contact',
  'cv-builder', 'docs', 'help', 'home', 'img', 'index', 'leaderboard', 'login', 'logout', 'markdown-page',
  'mathalgo', 'null', 'people', 'privacy', 'professional-documents', 'profile', 'projects',
  'reset-password', 'roadmap', 'root', 'search', 'settings', 'setup', 'signin', 'signup', 'static',
  'support', 'terms', 'undefined', 'user', 'users', '404',
]);

export function normalizeUsername(value) {
  return String(value ?? '').trim().toLowerCase();
}

// error or '' (empty = no public profile)
export function validateUsername(value) {
  const name = normalizeUsername(value);
  if (!name) return '';
  if (name.length < USERNAME_MIN || name.length > USERNAME_MAX) {
    return `Username phải dài từ ${USERNAME_MIN} tới ${USERNAME_MAX} kí tự.`;
  }
  if (!USERNAME_RE.test(name)) {
    return 'Chỉ dùng chữ thường, số, "-" hoặc "_", bắt đầu và kết thúc bằng chữ hoặc số.';
  }
  if (RESERVED_USERNAMES.has(name)) return 'Username này đã được giữ chỗ. Bạn chọn tên khác nha.';
  return '';
}

// '/kevinph4n' -> 'kevinph4n', else null
export function usernameFromPath(pathname) {
  const match = /^\/([A-Za-z0-9][A-Za-z0-9_-]{1,28}[A-Za-z0-9])\/?$/.exec(String(pathname || ''));
  if (!match) return null;
  const name = match[1].toLowerCase();
  return RESERVED_USERNAMES.has(name) ? null : name;
}

export function profilePath(username) {
  return `/${normalizeUsername(username)}`;
}
