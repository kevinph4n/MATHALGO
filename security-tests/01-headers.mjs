// 01: https, security headers, tls cert, exposed files, secrets in the js bundle
// nothing is written anywhere: GET requests only
import tls from 'node:tls';
import { config, reporter, pass, fail, warn, info } from './lib.mjs';

const r = reporter('01-headers');
const site = config.siteUrl;
const host = new URL(site).hostname;

const get = (url, opts = {}) => fetch(url, { redirect: 'manual', ...opts });

// 1) http -> https
await r.test('H1', 'HTTP tự chuyển sang HTTPS', 'High', async () => {
  const res = await get(`http://${host}/`);
  const to = res.headers.get('location') || '';
  return [301, 302, 307, 308].includes(res.status) && to.startsWith('https://')
    ? pass(`${res.status} -> ${to}`)
    : fail(`status ${res.status}, location "${to}"`);
});

// 2) headers on the main pages
const pages = ['/', '/login', '/profile', '/articles'];
const responses = {};
for (const page of pages) {
  const res = await fetch(`${site}${page}`);
  responses[page] = res;
  await res.arrayBuffer();
}
const h = (name) => pages.map((p) => responses[p].headers.get(name));
const all = (name) => h(name).every(Boolean);

await r.test('H2', 'Strict-Transport-Security (HSTS) ≥ 180 ngày', 'Medium', async () => {
  const value = responses['/'].headers.get('strict-transport-security') || '';
  const age = Number((/max-age=(\d+)/.exec(value) || [])[1] || 0);
  if (!value) return fail('thiếu header');
  return age >= 15552000 ? pass(value) : warn(`max-age thấp: ${value}`);
});

await r.test('H3', 'Chống clickjacking (X-Frame-Options / frame-ancestors)', 'Medium', async () => {
  const ok = pages.every((p) => {
    const xfo = responses[p].headers.get('x-frame-options') || '';
    const csp = responses[p].headers.get('content-security-policy') || '';
    return /deny|sameorigin/i.test(xfo) || /frame-ancestors/i.test(csp);
  });
  return ok ? pass('có trên mọi trang') : fail('trang /login, /profile có thể bị nhúng vào iframe của web khác');
});

await r.test('H4', 'Content-Security-Policy', 'Medium', async () => {
  const csp = responses['/'].headers.get('content-security-policy');
  const ro = responses['/'].headers.get('content-security-policy-report-only');
  if (csp) return pass(csp.slice(0, 160));
  if (ro) return warn(`mới ở chế độ report-only: ${ro.slice(0, 120)}…`);
  return fail('không có CSP');
});

await r.test('H5', 'X-Content-Type-Options: nosniff', 'Low', async () =>
  h('x-content-type-options').every((v) => /nosniff/i.test(v || '')) ? pass('nosniff') : fail('thiếu'),
);

await r.test('H6', 'Referrer-Policy', 'Low', async () =>
  all('referrer-policy') ? pass(responses['/'].headers.get('referrer-policy')) : warn('thiếu (trình duyệt dùng mặc định strict-origin-when-cross-origin)'),
);

await r.test('H7', 'Permissions-Policy', 'Low', async () =>
  all('permissions-policy') ? pass(responses['/'].headers.get('permissions-policy')) : warn('thiếu'),
);

await r.test('H8', 'Không lộ công nghệ server (x-powered-by)', 'Info', async () => {
  const leaked = h('x-powered-by').filter(Boolean);
  return leaked.length ? warn(`x-powered-by: ${leaked[0]}`) : pass('không có');
});

r.metric('cdn_edge', {
  'x-vercel-id': responses['/'].headers.get('x-vercel-id'),
  'x-vercel-cache': responses['/'].headers.get('x-vercel-cache'),
  server: responses['/'].headers.get('server'),
});

// 3) tls certificate
await r.test('H9', 'Chứng chỉ TLS hợp lệ, còn ≥ 14 ngày, TLS ≥ 1.2', 'High', async () => {
  const cert = await new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host }, () => {
      const peer = socket.getPeerCertificate();
      resolve({ protocol: socket.getProtocol(), validTo: peer.valid_to, issuer: peer.issuer?.O, authorized: socket.authorized });
      socket.end();
    });
    socket.setTimeout(10000, () => reject(new Error('tls timeout')));
    socket.on('error', reject);
  });
  const days = Math.floor((new Date(cert.validTo) - Date.now()) / 86400000);
  r.metric('tls', { ...cert, daysLeft: days });
  if (!cert.authorized) return fail('chứng chỉ không hợp lệ');
  if (!/TLSv1\.[23]/.test(cert.protocol)) return fail(`giao thức yếu ${cert.protocol}`);
  return days >= 14 ? pass(`${cert.protocol}, ${cert.issuer}, còn ${days} ngày`) : warn(`sắp hết hạn: còn ${days} ngày`);
});

await r.test('H10', 'Server từ chối TLS 1.0 / 1.1', 'Low', async () => {
  const ok = await new Promise((resolve) => {
    const socket = tls.connect({ host, port: 443, servername: host, maxVersion: 'TLSv1.1', minVersion: 'TLSv1' }, () => {
      socket.end();
      resolve(true);
    });
    socket.setTimeout(8000, () => resolve(false));
    socket.on('error', () => resolve(false));
  });
  return ok ? warn('vẫn bắt tay được bằng TLS ≤ 1.1') : pass('bị từ chối (hoặc node chặn sẵn)');
});

// 4) files that must never be public
const secretPaths = ['/.env', '/.env.local', '/.git/config', '/.git/HEAD', '/package.json', '/supabase/schema.sql', '/docusaurus.config.js', '/vercel.json', '/security-tests/.env.test'];
await r.test('H11', 'File nhạy cảm kg truy cập được (.env, .git, sql...)', 'Critical', async () => {
  const exposed = [];
  for (const p of secretPaths) {
    const res = await get(`${site}${p}`);
    const body = await res.text();
    // docusaurus serves its 404 page with status 404; a 200 with html shell is also fine
    const isHtmlShell = /<!doctype html/i.test(body.slice(0, 200));
    if (res.status === 200 && !isHtmlShell) exposed.push(`${p} (${body.length} bytes)`);
  }
  return exposed.length ? fail(`lộ: ${exposed.join(', ')}`) : pass(`${secretPaths.length}/${secretPaths.length} đường dẫn đều kg đọc được`);
});

// 5) js bundle: no secret keys, no source maps
const html = await (await fetch(`${site}/`)).text();
const scripts = [...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => new URL(m[1], site).href);
r.metric('bundle', { scripts: scripts.length });

await r.test('H12', 'Bundle JS kg chứa service_role / secret key', 'Critical', async () => {
  const found = [];
  let jwts = 0;
  for (const src of scripts) {
    const body = await (await fetch(src)).text();
    if (/sb_secret_[A-Za-z0-9_-]{10,}|phx_[A-Za-z0-9]{20,}/.test(body)) found.push(`${src}: secret key`);
    for (const m of body.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g)) {
      jwts += 1;
      try {
        const payload = JSON.parse(Buffer.from(m[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
        if (payload.role && payload.role !== 'anon') found.push(`${src}: jwt role=${payload.role}`);
      } catch {
        // not a jwt
      }
    }
  }
  if (found.length) return fail(found.join('; '));
  return pass(`${scripts.length} file js, ${jwts} jwt (đều là anon key – public, bình thường)`);
});

await r.test('H13', 'Kg public source map (.map)', 'Low', async () => {
  const sample = scripts.slice(0, 5);
  const open = [];
  for (const src of sample) {
    const res = await get(`${src}.map`);
    const body = await res.text();
    if (res.status === 200 && body.trim().startsWith('{')) open.push(src);
  }
  return open.length ? warn(`có source map: ${open.length}/${sample.length}`) : pass(`kiểm ${sample.length} file, kg có .map`);
});

// 6) supabase api over https only
await r.test('H14', 'Supabase API chỉ chạy HTTPS', 'High', async () => {
  if (!config.supabaseUrl) return info('thiếu REACT_APP_SUPABASE_URL');
  const res = await get(config.supabaseUrl.replace('https://', 'http://') + '/rest/v1/');
  const to = res.headers.get('location') || '';
  return res.status >= 300 && res.status < 400 && to.startsWith('https://')
    ? pass(`${res.status} -> https`)
    : res.status === 403 || res.status === 400
      ? pass(`http bị chặn (${res.status})`)
      : warn(`http trả ${res.status}`);
});

r.finish();
