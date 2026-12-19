// 04: latency (p50 / p95 / p99), network breakdown, light load test
// read only. load is capped (LOAD_RPS ≤ 50, LOAD_SECONDS ≤ 60) because this is production
import http from 'node:http';
import https from 'node:https';
import { performance } from 'node:perf_hooks';
import { config, hasSupabase, reporter, stats, sleep, pass, fail, warn, skip } from './lib.mjs';

const r = reporter('04-latency');
const api = config.supabaseUrl;
const auth = { apikey: config.anonKey, Authorization: `Bearer ${config.anonKey}` };

const now = new Date(Date.now() + 7 * 3600000); // vietnam time
const targets = [
  { name: 'site /', url: `${config.siteUrl}/` },
  { name: 'site /articles', url: `${config.siteUrl}/articles` },
];
if (hasSupabase()) {
  targets.push(
    // same queries as the home page / articles page / leaderboard
    { name: 'db bài mới (home)', url: `${api}/rest/v1/articles?select=id,title,author_name,topic,created_at&status=eq.published&order=created_at.desc&limit=4`, headers: auth },
    { name: 'db list articles', url: `${api}/rest/v1/articles?select=id,title,author_name,topic,is_pinned,view_count,created_at&status=eq.published&order=is_pinned.desc,created_at.desc&limit=100`, headers: auth },
    { name: 'db list competitions', url: `${api}/rest/v1/competitions?select=id,title,author_name,category,is_pinned,view_count,deadline,created_at&order=created_at.desc&limit=100`, headers: auth },
    {
      name: 'rpc get_leaderboard',
      url: `${api}/rest/v1/rpc/get_leaderboard`,
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_period: 'month', p_year: now.getUTCFullYear(), p_index: now.getUTCMonth() + 1, p_sort: 'articles' }),
    },
    { name: 'auth health', url: `${api}/auth/v1/health`, headers: auth },
  );
}

// one request with dns / tcp / tls / ttfb timings (new connection every time = worst case a visitor sees)
// pool: false (new connection) or { http, https } keep-alive agents
const agents = (options) => ({ http: new http.Agent(options), https: new https.Agent(options) });

function probe(target, pool) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const marks = {};
    const secure = target.url.startsWith('https:');
    const agent = pool ? pool[secure ? 'https' : 'http'] : false;
    const req = (secure ? https : http).request(target.url, { method: target.method || 'GET', headers: target.headers || {}, agent, timeout: 15000 }, (res) => {
      marks.ttfb = performance.now() - t0;
      let bytes = 0;
      res.on('data', (chunk) => {
        bytes += chunk.length;
      });
      res.on('end', () =>
        resolve({ ok: res.statusCode < 400, status: res.statusCode, total: performance.now() - t0, bytes, headers: res.headers, ...marks }),
      );
    });
    req.on('socket', (socket) => {
      if (pool) return; // reused keep-alive socket: only the total time matters
      socket.once('lookup', () => {
        marks.dns = performance.now() - t0;
      });
      socket.once('connect', () => {
        marks.tcp = performance.now() - t0;
      });
      socket.once('secureConnect', () => {
        marks.tls = performance.now() - t0;
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (error) => resolve({ ok: false, status: 0, error: error.message, total: performance.now() - t0 }));
    if (target.body) req.write(target.body);
    req.end();
  });
}

// 1) cold: new connection each time (first visit)
const cold = {};
for (const target of targets) {
  const rows = [];
  for (let i = 0; i < 5; i += 1) rows.push(await probe(target, false));
  cold[target.name] = {
    dns: stats(rows.map((x) => x.dns)).p50,
    tcp: stats(rows.map((x) => x.tcp)).p50,
    tls: stats(rows.map((x) => x.tls)).p50,
    ttfb: stats(rows.map((x) => x.ttfb)).p50,
    total: stats(rows.map((x) => x.total)).p50,
    kb: Math.round((rows[0].bytes || 0) / 102.4) / 10,
  };
  const h = rows[0].headers || {};
  // where the answer came from: vercel edge / cloudflare colo
  cold[target.name].edge = h['x-vercel-id']?.split('::')[0] || (h['cf-ray'] ? h['cf-ray'].split('-')[1] : undefined);
  cold[target.name].cache = h['x-vercel-cache'] || h['cf-cache-status'];
}
r.metric('cold_p50_ms (lần đầu vào, mở kết nối mới)', cold);

// 2) warm: keep-alive, many samples
const agent = agents({ keepAlive: true, maxSockets: 4 });
const warm = {};
for (const target of targets) {
  const rows = [];
  for (let i = 0; i < config.samples; i += 1) rows.push(await probe(target, agent));
  const errors = rows.filter((x) => !x.ok);
  warm[target.name] = { ...stats(rows.filter((x) => x.ok).map((x) => x.total)), errors: errors.length, statuses: [...new Set(errors.map((e) => e.status || e.error))] };
}
r.metric(`warm_ms (${config.samples} mẫu / mục, keep-alive)`, warm);

// thresholds: site from a cdn should be fast, db calls cross the ocean if the region is far
for (const [name, s] of Object.entries(warm)) {
  const budget = name.startsWith('site') ? 300 : 600;
  await r.test(`L.${name}`, `p95 ${name} < ${budget} ms, kg lỗi`, 'Medium', async () => {
    if (!s.n) return fail(`mọi request lỗi: ${s.statuses.join(',')}`);
    if (s.errors) return fail(`${s.errors} lỗi (${s.statuses.join(',')}), p95 ${s.p95} ms`);
    return s.p95 < budget ? pass(`p50 ${s.p50} / p95 ${s.p95} / p99 ${s.p99} ms`) : warn(`p95 ${s.p95} ms (> ${budget})`);
  });
}

// 3) light load: fixed rate, capped in-flight requests
async function load(target, rps, seconds, concurrency) {
  const results = [];
  let inFlight = 0;
  let dropped = 0;
  const loadAgent = agents({ keepAlive: true, maxSockets: concurrency });
  const end = performance.now() + seconds * 1000;
  const gap = 1000 / rps;
  const pending = [];
  let next = performance.now();
  while (performance.now() < end) {
    if (inFlight >= concurrency) {
      dropped += 1; // the server is slower than our rate
    } else {
      inFlight += 1;
      pending.push(
        probe(target, loadAgent).then((x) => {
          inFlight -= 1;
          results.push(x);
        }),
      );
    }
    next += gap;
    await sleep(Math.max(0, next - performance.now()));
  }
  await Promise.all(pending);
  loadAgent.http.destroy();
  loadAgent.https.destroy();
  const ok = results.filter((x) => x.ok);
  const codes = results.reduce((acc, x) => ({ ...acc, [x.status || x.error]: (acc[x.status || x.error] || 0) + 1 }), {});
  return {
    sent: results.length,
    rpsAchieved: Math.round((results.length / seconds) * 10) / 10,
    errorRate: results.length ? Math.round(((results.length - ok.length) / results.length) * 1000) / 10 : 100,
    skippedBecauseBusy: dropped,
    statusCodes: codes,
    latency: stats(ok.map((x) => x.total)),
  };
}

const loadTargets = [targets[0], targets.find((t) => t.name === 'db list articles')].filter(Boolean);
for (const target of loadTargets) {
  const result = await load(target, config.loadRps, config.loadSeconds, config.loadConcurrency);
  r.metric(`load ${target.name} (${config.loadRps} req/s × ${config.loadSeconds}s)`, result);
  await r.test(`LOAD.${target.name}`, `Tải nhẹ ${config.loadRps} req/s: lỗi < 1%, p95 < 1000 ms`, 'Medium', async () => {
    if (result.statusCodes[429]) return warn(`bị rate limit (429 × ${result.statusCodes[429]}) – tốt cho bảo mật, nhưng nhớ ngưỡng này`);
    if (result.errorRate >= 1) return fail(`lỗi ${result.errorRate}% ${JSON.stringify(result.statusCodes)}`);
    return result.latency.p95 < 1000 ? pass(`${result.rpsAchieved} req/s, p95 ${result.latency.p95} ms, lỗi ${result.errorRate}%`) : warn(`p95 ${result.latency.p95} ms`);
  });
  await sleep(3000);
}

if (!hasSupabase()) await r.test('L0', 'Đo database', 'Info', async () => skip('thiếu cấu hình Supabase trong .env'));
agent.http.destroy();
agent.https.destroy();
r.finish();
