// 08: login attacks: user enumeration, password brute force, reset e-mail spam
// runs LAST: after this your IP can be rate limited by supabase auth for ~5 minutes
// (the real site login from the same network too). only test account A is attacked
import { anonClient, config, hasAccounts, hasSupabase, reporter, rest, randomId, sleep, pass, fail, warn, info, skip } from './lib.mjs';

const r = reporter('08-auth');

if (!hasSupabase() || !hasAccounts()) {
  await r.test('U0', 'Cấu hình', 'Info', async () => skip('cần .env + security-tests/.env.test'));
  r.finish();
  process.exit();
}

const victim = config.accounts.a.email;
const tryLogin = async (email, password) => {
  const res = await rest('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  return { status: res.status, code: res.json?.error_code || res.json?.code || res.json?.error, message: res.json?.msg || res.json?.error_description || res.json?.message || '' };
};

// 1) enumeration: wrong password vs unknown e-mail must look the same
await r.test('U1', 'Kg dò được email nào đã đăng ký (qua đăng nhập)', 'Medium', async () => {
  const known = await tryLogin(victim, `Wrong-${randomId(10)}1`);
  const unknown = await tryLogin(`nobody-${randomId(10)}@example.com`, `Wrong-${randomId(10)}1`);
  r.metric('login_errors', { known, unknown });
  return known.status === unknown.status && known.message === unknown.message
    ? pass(`cả 2 đều: ${known.status} "${known.message}"`)
    : fail(`khác nhau: "${known.message}" vs "${unknown.message}"`);
});

// 2) brute force: how many wrong passwords before supabase says 429
await r.test('U2', `Dò mật khẩu: bị chặn trước ${config.bruteforceAttempts} lần sai`, 'High', async () => {
  const started = Date.now();
  for (let i = 1; i <= config.bruteforceAttempts; i += 1) {
    const res = await tryLogin(victim, `Guess-${randomId(8)}${i}`);
    if (res.status === 429) {
      r.metric('bruteforce', { blockedAtAttempt: i, seconds: Math.round((Date.now() - started) / 1000) });
      return pass(`429 ở lần thứ ${i} (${Math.round((Date.now() - started) / 1000)} giây)`);
    }
  }
  r.metric('bruteforce', { blockedAtAttempt: null, attempts: config.bruteforceAttempts });
  return warn(`${config.bruteforceAttempts} lần sai liên tục vẫn chưa bị chặn – xem Auth > Rate Limits / bật CAPTCHA`);
});

// 3) password reset spam: same e-mail twice in a row
await r.test('U3', 'Spam email đặt lại mật khẩu', 'Medium', async () => {
  const db = anonClient();
  const first = await db.auth.resetPasswordForEmail(victim, { redirectTo: `${config.siteUrl}/reset-password` });
  await sleep(500);
  const second = await db.auth.resetPasswordForEmail(victim, { redirectTo: `${config.siteUrl}/reset-password` });
  if (first.error && first.error.status === 429) return pass(`đã bị chặn từ lần 1 (còn rate limit từ test trước): ${first.error.message}`);
  return second.error ? pass(`lần 2 bị chặn: ${second.error.message}`) : fail('gửi liên tục được (inbox người khác có thể bị spam)');
});

// 4) open redirect in reset e-mail: supabase must refuse a redirect outside the allow list
await r.test('U4', 'Link đặt lại mật khẩu kg chuyển về web lạ', 'Medium', async () => {
  const db = anonClient();
  const res = await db.auth.resetPasswordForEmail(`nobody-${randomId(8)}@example.com`, { redirectTo: 'https://evil.example/steal' });
  return info(
    res.error
      ? `server trả lỗi: ${res.error.message}`
      : 'server kg báo lỗi (Supabase lặng lẽ thay redirect lạ bằng Site URL) – kiểm Auth > URL Configuration chỉ có https://mathalgo.com/**',
  );
});

// 5) sign-up policy (no account is created: invalid values only)
await r.test('U5', 'Đăng ký với mật khẩu yếu "123456"', 'Medium', async () => {
  const db = anonClient();
  const res = await db.auth.signUp({ email: `sectest-${randomId(8)}@invalid`, password: '123456' });
  if (res.error && /password/i.test(res.error.message)) return pass(res.error.message);
  if (res.error) return info(`bị chặn vì lý do khác: ${res.error.message} – kiểm Auth > Password strength trên dashboard`);
  return fail('tạo được tài khoản với mật khẩu yếu (xoá user sectest-…@invalid trên dashboard)');
});

r.finish();
