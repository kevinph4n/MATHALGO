// shared helpers for the security tests (node 20+, no extra packages)
// run everything from the repo root: node security-tests/run-all.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { createClient } from '@supabase/supabase-js';

export const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(TEST_DIR, '..');
export const RESULTS_DIR = path.join(TEST_DIR, 'results');
export const TAG = '[SECTEST]'; // every row the tests create starts with this

// ---------- env ----------

// same rules as docusaurus.config.js: never overrides what is already set
function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).replace(/^export\s+/, '').trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, ''); // inline comment
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(path.join(TEST_DIR, '.env.test'));
loadEnvFile(path.join(ROOT, '.env'));

// 'https://xxx.supabase.co/rest/v1/' -> 'https://xxx.supabase.co'
function origin(raw) {
  if (!raw) return '';
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return '';
  }
}

const num = (value, fallback, min, max) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

export const config = {
  supabaseUrl: origin(process.env.REACT_APP_SUPABASE_URL),
  anonKey: (process.env.REACT_APP_SUPABASE_ANON_KEY || '').trim(),
  siteUrl: origin(process.env.SITE_URL) || 'https://mathalgo.com',
  accounts: {
    a: { email: (process.env.TEST_A_EMAIL || '').trim(), password: process.env.TEST_A_PASSWORD || '' },
    b: { email: (process.env.TEST_B_EMAIL || '').trim(), password: process.env.TEST_B_PASSWORD || '' },
  },
  // hard caps: this runs against production
  loadRps: num(process.env.LOAD_RPS, 20, 1, 50),
  loadSeconds: num(process.env.LOAD_SECONDS, 30, 5, 60),
  loadConcurrency: num(process.env.LOAD_CONCURRENCY, 10, 1, 20),
  samples: num(process.env.LATENCY_SAMPLES, 50, 10, 200),
  uptimeMinutes: num(process.env.UPTIME_MINUTES, 5, 1, 60),
  bruteforceAttempts: num(process.env.BRUTEFORCE_ATTEMPTS, 25, 5, 40),
};

export const hasSupabase = () => Boolean(config.supabaseUrl && config.anonKey);
export const hasAccounts = () =>
  Boolean(config.accounts.a.email && config.accounts.a.password && config.accounts.b.email && config.accounts.b.password);

// never print secrets
export const mask = (value) => (value ? `${String(value).slice(0, 3)}…(${String(value).length})` : '(trống)');

// ---------- supabase clients ----------

const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

export function anonClient() {
  return createClient(config.supabaseUrl, config.anonKey, clientOptions);
}

// signed-in client for test account 'a' or 'b'
export async function signIn(which) {
  const account = config.accounts[which];
  const client = createClient(config.supabaseUrl, config.anonKey, clientOptions);
  const { data, error } = await client.auth.signInWithPassword({ email: account.email, password: account.password });
  if (error || !data?.session) {
    throw new Error(`đăng nhập tài khoản test ${which.toUpperCase()} thất bại: ${error?.message || 'no session'}`);
  }
  return { client, user: data.user, session: data.session };
}

// raw rest call (for headers, forged tokens...)
export async function rest(pathname, { token, method = 'GET', body, headers = {} } = {}) {
  const started = performance.now();
  const res = await fetch(`${config.supabaseUrl}${pathname}`, {
    method,
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${token || config.anonKey}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, json, text, ms: performance.now() - started };
}

// ---------- verdict helpers ----------

// codes that mean "the database said no"
const DENY_CODES = new Set(['42501', 'PGRST301', 'PGRST302', 'PGRST202', 'PGRST116', '42883', '42P01', '42703']);

// error = blocked; data [] = rls hid everything
export function denied(res) {
  if (res?.error) {
    const code = String(res.error.code || '');
    const status = Number(res.status || res.error.status || res.error.statusCode || 0);
    return DENY_CODES.has(code) || [401, 403, 404].includes(status) || /permission denied|row-level security|not_|locked/i.test(res.error.message || '');
  }
  if (Array.isArray(res?.data)) return res.data.length === 0;
  return res?.data === null || res?.data === undefined;
}

export const errText = (res) =>
  res?.error
    ? `${res.error.code || res.status || ''} ${res.error.message || ''}`.trim()
    : `ok (${Array.isArray(res?.data) ? `${res.data.length} dòng` : res?.data === null ? 'null' : typeof res?.data})`;

export const pass = (detail) => ({ status: 'PASS', detail });
export const fail = (detail) => ({ status: 'FAIL', detail });
export const warn = (detail) => ({ status: 'WARN', detail });
export const info = (detail) => ({ status: 'INFO', detail });
export const skip = (detail) => ({ status: 'SKIP', detail });

// ---------- stats ----------

export function stats(values) {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return { n: 0 };
  const at = (p) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  const round = (v) => Math.round(v * 10) / 10;
  return {
    n: sorted.length,
    min: round(sorted[0]),
    p50: round(at(50)),
    p90: round(at(90)),
    p95: round(at(95)),
    p99: round(at(99)),
    max: round(sorted[sorted.length - 1]),
    avg: round(sorted.reduce((s, v) => s + v, 0) / sorted.length),
  };
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function timed(fn) {
  const started = performance.now();
  const value = await fn();
  return { value, ms: performance.now() - started };
}

export const randomId = (len = 6) => Math.random().toString(36).slice(2, 2 + len).padEnd(len, '0');

// ---------- state shared between scripts (what to clean up) ----------

const STATE_FILE = path.join(RESULTS_DIR, 'state.json');

export function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return { articles: [], avatars: [], profiles: {} };
  }
}

export function saveState(state) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

// delete every unpublished [SECTEST] article of this account (leftovers of an old run too)
export async function removeTestArticles(client) {
  const { data, error } = await client.rpc('my_articles');
  if (error) return { removed: 0, stuck: [], error };
  const mine = (data || []).filter((a) => a.title?.startsWith(TAG));
  let removed = 0;
  const stuck = [];
  for (const article of mine) {
    if (article.status === 'published') {
      stuck.push(article.id); // should never happen: only reviewers publish
      continue;
    }
    if (article.status === 'pending') await client.rpc('withdraw_my_article', { p_id: article.id });
    const res = await client.rpc('delete_my_article', { p_id: article.id });
    if (res.error) stuck.push(article.id);
    else removed += 1;
  }
  return { removed, stuck, error: null };
}

// ---------- reporter ----------

const ICON = { PASS: '✅', FAIL: '❌', WARN: '⚠️ ', INFO: 'ℹ️ ', SKIP: '⏭️ ', ERROR: '💥' };

export function reporter(suite) {
  const results = [];
  const metrics = {};
  console.log(`\n=== ${suite} ===`);

  return {
    // id, title, severity if it fails (Critical | High | Medium | Low | Info)
    async test(id, title, severity, fn) {
      let verdict;
      const started = performance.now();
      try {
        verdict = (await fn()) || info('');
      } catch (error) {
        verdict = { status: 'ERROR', detail: error?.message || String(error) };
      }
      const row = { id, title, severity, ...verdict, ms: Math.round(performance.now() - started) };
      results.push(row);
      console.log(`${ICON[row.status] || ''} [${row.status}] ${id} ${title}${row.detail ? ` – ${row.detail}` : ''}`);
      return row;
    },
    metric(name, value) {
      metrics[name] = value;
      console.log(`📊 ${name}: ${JSON.stringify(value)}`);
    },
    finish() {
      fs.mkdirSync(RESULTS_DIR, { recursive: true });
      const counts = results.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
      const out = { suite, finishedAt: new Date().toISOString(), site: config.siteUrl, counts, results, metrics };
      fs.writeFileSync(path.join(RESULTS_DIR, `${suite}.json`), JSON.stringify(out, null, 2));
      console.log(`--- ${suite}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ') || 'không có test'}`);
      process.exitCode = counts.FAIL || counts.ERROR ? 1 : 0;
      return out;
    },
  };
}
