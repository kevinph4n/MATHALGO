// 05: database reliability: write -> read freshness, consistency, uptime probe
// uses test account A: 1 draft (only A and reviewers can see it) + a marker in A's bio, both cleaned up at the end
import { performance } from 'node:perf_hooks';
import {
  anonClient, config, hasAccounts, hasSupabase, signIn, reporter, stats, sleep, timed, randomId,
  loadState, saveState, removeTestArticles, pass, fail, warn, skip, TAG,
} from './lib.mjs';

const r = reporter('05-freshness');

if (!hasSupabase() || !hasAccounts()) {
  await r.test('F0', 'Cấu hình', 'Info', async () => skip('cần .env (Supabase) + security-tests/.env.test (2 tài khoản test)'));
  r.finish();
  process.exit();
}

const state = loadState();
const anon = anonClient();
const A = await signIn('a');

// leftovers of an interrupted run would hit the 20-draft limit
await removeTestArticles(A.client);
const db = A.client;

// A needs a username to write articles
const { data: profileRows } = await db.from('profiles').select('username, bio').eq('id', A.user.id);
const original = profileRows?.[0] || { username: null, bio: null };
state.profiles.a ??= { ...original }; // keep the very first snapshot for cleanup
if (!original.username) {
  const username = `sectest-a-${randomId(4)}`;
  const res = await db.from('profiles').update({ username }).eq('id', A.user.id).select('id');
  if (res.error) throw new Error(`kg đặt được username cho A: ${res.error.message}`);
  original.username = username;
}
saveState(state);

// 1) write -> read: save a draft, then read it back until the new text shows
const created = await db.rpc('save_my_article', { p_id: null, p_title: `${TAG} freshness`, p_topic: 'Kiến thức', p_content: 'v0' });
if (created.error) throw new Error(`kg tạo được bài nháp: ${created.error.message}`);
const articleId = created.data;
state.articles.push({ who: 'a', id: articleId });
saveState(state);

const writeMs = [];
const visibleAfterMs = [];
const readsNeeded = [];
for (let i = 1; i <= 15; i += 1) {
  const marker = `v${i}-${randomId(8)}`;
  const t0 = performance.now();
  const save = await db.rpc('save_my_article', { p_id: articleId, p_title: `${TAG} freshness`, p_topic: 'Kiến thức', p_content: marker });
  writeMs.push(performance.now() - t0);
  if (save.error) throw new Error(`ghi lỗi: ${save.error.message}`);
  let reads = 0;
  for (;;) {
    reads += 1;
    const { data } = await db.from('articles').select('content').eq('id', articleId);
    if (data?.[0]?.content === marker) break;
    if (reads >= 50) break;
    await sleep(20);
  }
  visibleAfterMs.push(performance.now() - t0);
  readsNeeded.push(reads);
}
r.metric('write_ms (lưu bài)', stats(writeMs));
r.metric('write_to_visible_ms (từ lúc bấm lưu tới lúc đọc thấy)', stats(visibleAfterMs));
await r.test('F1', 'Đọc ngay sau khi ghi thấy dữ liệu mới (read-after-write)', 'High', async () => {
  const stale = readsNeeded.filter((n) => n > 1).length;
  if (readsNeeded.some((n) => n >= 50)) return fail('có lần ghi xong đọc mãi kg thấy');
  return stale === 0 ? pass(`15/15 lần đọc thấy ngay ở lần đọc đầu tiên`) : warn(`${stale}/15 lần phải đọc lại (có độ trễ đồng bộ)`);
});

// 2) public view: profile change shows up for everyone
const bioMarker = `${TAG} ${randomId(8)}`;
const t1 = performance.now();
await db.from('profiles').update({ bio: bioMarker }).eq('id', A.user.id);
let profileVisible = null;
for (let i = 0; i < 50; i += 1) {
  const { data } = await anon.rpc('get_public_profile', { p_username: original.username });
  if (data?.bio === bioMarker) {
    profileVisible = performance.now() - t1;
    break;
  }
  await sleep(50);
}
await db.from('profiles').update({ bio: original.bio }).eq('id', A.user.id);
await r.test('F2', 'Sửa trang cá nhân -> người khác thấy ngay', 'Medium', async () =>
  profileVisible === null ? fail('sau 50 lần đọc vẫn chưa thấy') : pass(`${Math.round(profileVisible)} ms`),
);

// 3) view counter: value returned = value stored
const { data: published } = await anon.from('articles').select('id, view_count').eq('status', 'published').order('created_at', { ascending: true }).limit(1);
await r.test('F3', 'Lượt xem: số trả về khớp số lưu trong DB', 'Low', async () => {
  if (!published?.length) return skip('chưa có bài đã đăng');
  const id = published[0].id;
  const { data: returned } = await anon.rpc('record_article_view', { p_article_id: id });
  const { data: after } = await anon.from('articles').select('view_count').eq('id', id);
  return Number(returned) === Number(after?.[0]?.view_count) ? pass(`bài ${id}: ${returned}`) : fail(`rpc ${returned} khác db ${after?.[0]?.view_count}`);
});

// 4) concurrency: 10 parallel saves on one row -> last write wins, no error / deadlock
await r.test('F4', '10 lần lưu song song cùng 1 bài: kg lỗi, kg deadlock', 'Medium', async () => {
  const results = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      timed(() => db.rpc('save_my_article', { p_id: articleId, p_title: `${TAG} freshness`, p_topic: 'Kiến thức', p_content: `parallel-${i}` })),
    ),
  );
  const errors = results.filter((x) => x.value.error);
  const { data } = await db.from('articles').select('content').eq('id', articleId);
  const final = data?.[0]?.content || '';
  r.metric('parallel_save_ms', stats(results.map((x) => x.ms)));
  if (errors.length) return fail(`${errors.length} lỗi: ${errors[0].value.error.message}`);
  return /^parallel-\d$/.test(final) ? pass(`kết quả cuối: ${final}`) : fail(`dữ liệu lạ: ${final}`);
});

// 5) uptime probe: site + db + auth every 10 s
const checks = {
  site: () => fetch(`${config.siteUrl}/`, { method: 'GET' }).then((res) => res.ok),
  db: () => anon.from('articles').select('id').limit(1).then((res) => !res.error),
  auth: () => fetch(`${config.supabaseUrl}/auth/v1/health`, { headers: { apikey: config.anonKey } }).then((res) => res.ok),
};
const uptime = Object.fromEntries(Object.keys(checks).map((k) => [k, { ok: 0, total: 0, ms: [] }]));
const until = performance.now() + config.uptimeMinutes * 60000;
console.log(`… đo uptime ${config.uptimeMinutes} phút (10 giây / lần)`);
while (performance.now() < until) {
  await Promise.all(
    Object.entries(checks).map(async ([name, check]) => {
      const t = performance.now();
      const ok = await check().catch(() => false);
      uptime[name].total += 1;
      if (ok) uptime[name].ok += 1;
      uptime[name].ms.push(performance.now() - t);
    }),
  );
  await sleep(10000);
}
const summary = Object.fromEntries(
  Object.entries(uptime).map(([k, v]) => [k, { availability: `${Math.round((v.ok / v.total) * 10000) / 100}%`, checks: v.total, p95_ms: stats(v.ms).p95 }]),
);
r.metric(`uptime ${config.uptimeMinutes} phút`, summary);
await r.test('F5', 'Uptime trong lúc đo = 100%', 'High', async () => {
  const down = Object.entries(uptime).filter(([, v]) => v.ok < v.total);
  return down.length ? fail(down.map(([k, v]) => `${k} rớt ${v.total - v.ok}/${v.total}`).join(', ')) : pass(JSON.stringify(summary));
});

// cleanup: delete the draft now (07-cleanup also retries)
const del = await db.rpc('delete_my_article', { p_id: articleId });
if (!del.error) {
  state.articles = state.articles.filter((a) => a.id !== articleId);
  saveState(state);
}

r.finish();
