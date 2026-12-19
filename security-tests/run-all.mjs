// chạy toàn bộ: node security-tests/run-all.mjs        (từ thư mục gốc repo)
// chạy 1 phần:  node security-tests/run-all.mjs 01 03   (theo số đầu tên file)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { TEST_DIR, RESULTS_DIR, config, hasAccounts, hasSupabase, mask } from './lib.mjs';

const SUITES = ['01-headers', '02-anon', '03-render', '04-latency', '05-freshness', '06-cross-user', '07-cleanup', '08-auth'];
const only = process.argv.slice(2);
const selected = only.length ? SUITES.filter((s) => only.some((o) => s.startsWith(o))) : [...SUITES];
// write tests (05, 06) are always followed by cleanup, before 08-auth can rate limit the logins
if (selected.some((s) => /^0[56]/.test(s)) && !selected.includes('07-cleanup')) {
  const lastWrite = Math.max(selected.indexOf('05-freshness'), selected.indexOf('06-cross-user'));
  selected.splice(lastWrite + 1, 0, '07-cleanup');
}

console.log('MathAlgo security tests');
console.log(`site: ${config.siteUrl}`);
console.log(`supabase: ${config.supabaseUrl || '(thiếu)'}  anon key: ${mask(config.anonKey)}`);
console.log(`tài khoản test: ${hasAccounts() ? `${mask(config.accounts.a.email)} / ${mask(config.accounts.b.email)}` : '(chưa có .env.test -> bỏ qua test cần đăng nhập)'}`);
console.log(`tải: ${config.loadRps} req/s × ${config.loadSeconds}s, uptime ${config.uptimeMinutes} phút`);
if (!hasSupabase()) console.log('⚠️  thiếu REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY trong .env');

fs.mkdirSync(RESULTS_DIR, { recursive: true });
const startedAt = new Date();

for (const suite of selected) {
  const res = spawnSync(process.execPath, [path.join(TEST_DIR, `${suite}.mjs`)], { stdio: 'inherit' });
  if (res.status !== 0) console.log(`(${suite} kết thúc với mã ${res.status})`);
}

// summary.md
const rows = [];
const metrics = [];
for (const suite of selected) {
  const file = path.join(RESULTS_DIR, `${suite}.json`);
  if (!fs.existsSync(file)) continue;
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (new Date(data.finishedAt) < startedAt) continue; // old result
  for (const t of data.results) rows.push({ suite, ...t });
  for (const [name, value] of Object.entries(data.metrics || {})) metrics.push({ suite, name, value });
}

const count = (s) => rows.filter((r) => r.status === s).length;
const order = { FAIL: 0, ERROR: 1, WARN: 2, INFO: 3, PASS: 4, SKIP: 5 };
const sevOrder = { Critical: 0, High: 1, Medium: 2, Low: 3, Info: 4 };
rows.sort((a, b) => order[a.status] - order[b.status] || sevOrder[a.severity] - sevOrder[b.severity]);

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const md = [
  `# MathAlgo – kết quả kiểm tra bảo mật & độ ổn định`,
  ``,
  `- Thời gian: ${startedAt.toISOString()} → ${new Date().toISOString()}`,
  `- Site: ${config.siteUrl}`,
  `- Tổng: ${rows.length} test · ✅ PASS ${count('PASS')} · ❌ FAIL ${count('FAIL')} · ⚠️ WARN ${count('WARN')} · 💥 ERROR ${count('ERROR')} · ℹ️ INFO ${count('INFO')} · ⏭️ SKIP ${count('SKIP')}`,
  ``,
  `## Test`,
  ``,
  `| Kết quả | Mức độ | ID | Test | Chi tiết |`,
  `|---|---|---|---|---|`,
  ...rows.map((r) => `| ${r.status} | ${r.severity} | ${r.suite.slice(0, 2)}/${esc(r.id)} | ${esc(r.title)} | ${esc(r.detail).slice(0, 220)} |`),
  ``,
  `## Số liệu`,
  ``,
  ...metrics.flatMap((m) => [`### ${m.suite} · ${m.name}`, '', '```json', JSON.stringify(m.value, null, 2), '```', '']),
].join('\n');

const out = path.join(RESULTS_DIR, `summary-${startedAt.toISOString().slice(0, 16).replace(/[:T]/g, '-')}.md`);
fs.writeFileSync(out, md);
console.log(`\n📄 báo cáo: ${path.relative(process.cwd(), out)}`);
console.log(`✅ ${count('PASS')}  ❌ ${count('FAIL')}  ⚠️ ${count('WARN')}  💥 ${count('ERROR')}`);
process.exitCode = count('FAIL') || count('ERROR') ? 1 : 0;
