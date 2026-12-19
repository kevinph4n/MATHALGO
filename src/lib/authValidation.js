// client-side input helpers, server enforces (rls, check constraints)

export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72; // bcrypt: only the first 72 bytes count
export const NAME_MAX_LENGTH = 100;

// control, zero-width, bidi-override chars
const INVISIBLE_CHARS = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
// no /g: stateless .test()
const HAS_INVISIBLE_CHARS = new RegExp(INVISIBLE_CHARS.source);

// free text sanitizer: normalize, strip invisible chars and <>, collapse spaces
export function sanitizeText(value, maxLength = NAME_MAX_LENGTH) {
  if (typeof value !== 'string') return '';
  return Array.from(
    value
      .normalize('NFC')
      .replace(INVISIBLE_CHARS, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  )
    .slice(0, maxLength)
    .join('');
}

// multi-line sanitizer (bio): keeps line breaks
export function sanitizeMultiline(value, maxLength = 1000) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(INVISIBLE_CHARS, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return Array.from(cleaned).slice(0, maxLength).join('').trim();
}

export function normalizeEmail(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFKC').trim().toLowerCase();
}

// e-mail error or ''
export function validateEmail(email) {
  if (!email) return 'Bạn chưa nhập email.';
  if (email.length > EMAIL_MAX_LENGTH) return 'Email dài quá.';
  if (HAS_INVISIBLE_CHARS.test(email)) return 'Email có kí tự không hợp lệ.';
  // local@domain.tld, no special chars
  if (!/^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"'.]+(\.[^\s@<>()[\]\\,;:"'.]+)*\.[A-Za-z]{2,}$/.test(email)) {
    return 'Email không hợp lệ.';
  }
  return '';
}

// sign-up password error or ''
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) return 'Bạn chưa nhập mật khẩu.';
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} kí tự.`;
  }
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return `Mật khẩu dài quá (tối đa ${PASSWORD_MAX_BYTES} byte).`;
  }
  if (!/[A-Za-zÀ-ỹ]/.test(password) || !/\d/.test(password)) {
    return 'Mật khẩu phải có cả chữ và số.';
  }
  return '';
}

// safe redirect: same-site relative paths only
export function safeRedirectPath(path, fallback = '/') {
  if (typeof path !== 'string') return fallback;
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001F\u007F\\]/.test(path)) return fallback;
  return path;
}
