// link ngoài trong bài viết: chỉ nhận link https "nhìn thấy được đích thật"
// kiểm tra lúc HIỂN THỊ (mọi người đọc đều qua bước này), nên kể cả nội dung bị chèn thẳng vào database cũng kg lọt

// link rút gọn: che mất trang đích thật -> chặn
export const SHORTENER_HOSTS = [
  'bit.ly',
  'bitly.com',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'v.gd',
  'buff.ly',
  'cutt.ly',
  'rebrand.ly',
  'shorturl.at',
  'rb.gy',
  'tiny.cc',
  't.ly',
  's.id',
  'lnkd.in',
  'shorte.st',
  'adf.ly',
  'linktr.ee',
];

// domain bị chặn thủ công (phát hiện lừa đảo / mã độc thì thêm vào đây)
export const BLOCKED_HOSTS = [];

export const LINK_BLOCK_REASONS = {
  invalid: 'link sai định dạng',
  protocol: 'chỉ nhận link https',
  userinfo: 'link có tên đăng nhập giả trước dấu @',
  port: 'link có cổng lạ',
  ip: 'link tới địa chỉ IP thay vì tên miền',
  punycode: 'tên miền dùng ký tự giả dạng (punycode)',
  shortener: 'link rút gọn che mất trang đích',
  blocked: 'tên miền nằm trong danh sách chặn',
};

const matchesHost = (host, list) => list.some((domain) => host === domain || host.endsWith(`.${domain}`));

// -> { ok, host, reason }
export function checkExternalLink(raw) {
  let url;
  try {
    url = new URL(String(raw ?? ''));
  } catch {
    return { ok: false, host: '', reason: 'invalid' };
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (url.protocol !== 'https:') return { ok: false, host, reason: 'protocol' };
  // https://google.com@evil.com -> thật ra là evil.com
  if (url.username || url.password) return { ok: false, host, reason: 'userinfo' };
  if (url.port) return { ok: false, host, reason: 'port' };
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':') || host.startsWith('[')) {
    return { ok: false, host, reason: 'ip' };
  }
  if (!host.includes('.')) return { ok: false, host, reason: 'invalid' };
  if (host.split('.').some((label) => label.startsWith('xn--'))) return { ok: false, host, reason: 'punycode' };
  if (matchesHost(host, SHORTENER_HOSTS)) return { ok: false, host, reason: 'shortener' };
  if (matchesHost(host, BLOCKED_HOSTS)) return { ok: false, host, reason: 'blocked' };
  return { ok: true, host: host.replace(/^www\./, ''), reason: '' };
}

// mọi link [chữ](https://...) trong 1 đoạn chữ (cho trang duyệt bài)
export function extractExternalLinks(text) {
  const links = [];
  const re = /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;
  let match;
  while ((match = re.exec(String(text ?? ''))) !== null) {
    links.push({ text: match[1], href: match[2], ...checkExternalLink(match[2]) });
  }
  return links;
}
