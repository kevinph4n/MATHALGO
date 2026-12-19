// 03: stored xss + client dos, offline (no network)
// feeds attack payloads into the real parsers of the site (src/lib/*.js) and katex
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import katex from 'katex';
import { ROOT, reporter, pass, fail, warn } from './lib.mjs';

const r = reporter('03-render');

// src/lib files are esm without imports: load them as data: modules (works on any node 20+)
async function loadModule(relative) {
  const code = fs.readFileSync(path.join(ROOT, relative), 'utf8');
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

const markdown = await loadModule('src/lib/markdown.js');
const articleFormat = await loadModule('src/lib/articleFormat.js');

// same options as src/components/Articles/MathText.js
const KATEX_OPTIONS = { throwOnError: false, trust: false, strict: 'ignore', output: 'html' };

// site-link regex, copied live from MathText.js
const mathTextSrc = fs.readFileSync(path.join(ROOT, 'src/components/Articles/MathText.js'), 'utf8');
const siteLinkLiteral = /const SITE_LINK_RE = \/(.+)\/g;/.exec(mathTextSrc)?.[1];
const SITE_LINK_RE = siteLinkLiteral ? new RegExp(siteLinkLiteral, 'g') : null;

const links = (tokens, out = []) => {
  for (const t of tokens) {
    if (t.type === 'link') out.push(t.href);
    if (t.children) links(t.children, out);
  }
  return out;
};

// 1) markdown links: only https://
const linkPayloads = [
  '[bấm](javascript:alert(1))',
  '[bấm](JaVaScRiPt:alert(1))',
  '[bấm](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)',
  '[bấm](vbscript:msgbox(1))',
  '[bấm](//evil.example/x)',
  '[bấm](http://evil.example/x)',
  '[bấm](https://ok.example/x" onmouseover="alert(1))',
  '[bấm](\u0001javascript:alert(1))',
];
await r.test('X1', 'Markdown link chỉ nhận https:// (chặn javascript:, data:, //)', 'High', async () => {
  const bad = [];
  for (const payload of linkPayloads) {
    for (const href of links(markdown.parseInline(payload, { links: true, code: true }))) {
      if (!/^https:\/\/[^\s"]+$/.test(href)) bad.push(`${payload} -> ${href}`);
    }
  }
  return bad.length ? fail(bad.join(' | ')) : pass(`${linkPayloads.length} payload, kg cái nào thành link nguy hiểm`);
});

// 2) raw html stays text
await r.test('X2', 'HTML thô (<script>, <img onerror>) chỉ là chữ', 'High', async () => {
  const payloads = ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<svg/onload=alert(1)>', '<iframe src="https://evil.example">'];
  for (const p of payloads) {
    const tokens = markdown.parseInline(p, { links: true, code: true });
    if (tokens.some((t) => t.type !== 'text')) return fail(`${p} thành token ${tokens.map((t) => t.type)}`);
  }
  return pass('đều là text, React tự escape khi render');
});

// 3) internal links: no protocol-relative / look-alike domains
await r.test('X3', 'Link nội bộ kg bị lừa (//evil, mathalgo.com.evil)', 'Medium', async () => {
  if (!SITE_LINK_RE) return warn('kg đọc được SITE_LINK_RE trong MathText.js');
  const payloads = ['[x](//evil.example)', '[x](/\\evil.example)', '[x](https://mathalgo.com.evil.example/a)', '[x](https://evil.example/mathalgo.com/)', '[x](/%2F%2Fevil.example)'];
  const hits = payloads.filter((p) => {
    const m = new RegExp(SITE_LINK_RE.source, 'g').exec(p);
    if (!m) return false;
    const to = m[2].replace(/^https:\/\/(?:www\.)?mathalgo\.com/, '') || '/';
    // '/%2F%2Fevil' stays a path on this site (404), only '//' or '/\\' would leave the site
    return !to.startsWith('/') || to.startsWith('//') || to.startsWith('/\\');
  });
  return hits.length ? fail(hits.join(' | ')) : pass(`${payloads.length} payload bị loại hoặc chỉ ra trang nội bộ`);
});

// 4) katex: trust false blocks \href, \url, \includegraphics, \htmlData
await r.test('X4', 'Công thức KaTeX kg chạy được link / html', 'High', async () => {
  const payloads = [
    '\\href{javascript:alert(1)}{bấm}',
    '\\url{javascript:alert(1)}',
    '\\includegraphics{https://evil.example/x.png}',
    '\\htmlData{onload=alert(1)}{x}',
    '\\htmlClass{x" onmouseover="alert(1)}{x}',
    '\\htmlStyle{background:url(javascript:alert(1))}{x}',
    '\\text{<img src=x onerror=alert(1)>}',
  ];
  const bad = [];
  for (const tex of payloads) {
    const html = katex.renderToString(tex, KATEX_OPTIONS);
    // only real tags / attributes count: escaped text like &lt;img ...&gt; is harmless
    if (/<(img|script|iframe|a|object|embed)\b|<[^>]*\s(on\w+|href|src)\s*=|<[^>]*javascript:/i.test(html)) bad.push(tex);
  }
  return bad.length ? fail(`lọt: ${bad.join(' | ')}`) : pass(`${payloads.length} payload đều bị chặn (katex ${katex.version})`);
});

// 5) client dos: huge / nasty input must render fast
const timeIt = (fn) => {
  const t = performance.now();
  fn();
  return Math.round(performance.now() - t);
};

await r.test('X5', 'ReDoS: parser markdown với 50.000 ký tự xấu', 'Medium', async () => {
  const inputs = {
    '**a lặp': '**a'.repeat(16000),
    '*a lặp': '*a '.repeat(16000),
    '[ lặp': '[a]('.repeat(12000),
    '` lặp': '`a'.repeat(24000),
    '$ lặp': '$a'.repeat(24000),
  };
  const times = {};
  for (const [label, text] of Object.entries(inputs)) {
    times[label] = timeIt(() => {
      articleFormat.parseArticleContent(text);
      for (const part of articleFormat.splitMath(text)) if (part.type === 'text') markdown.parseInline(part.value, { links: true, code: true });
    });
  }
  r.metric('parser_ms', times);
  const worst = Math.max(...Object.values(times));
  return worst < 500 ? pass(`chậm nhất ${worst} ms`) : worst < 3000 ? warn(`chậm nhất ${worst} ms – trình duyệt sẽ khựng`) : fail(`${worst} ms – có thể treo tab người đọc`);
});

await r.test('X6', 'KaTeX DoS: macro đệ quy / lồng sâu kg làm sập trang', 'Medium', async () => {
  const payloads = {
    'macro đệ quy': '\\def\\a{\\a\\a}\\a',
    'lồng 3000 ngoặc': '{'.repeat(3000) + 'x' + '}'.repeat(3000),
    'phân số lồng': '\\frac{'.repeat(300) + '1' + '}{2}'.repeat(300),
    '400 ký hiệu tổng': '\\sum_{i=1}^{n} '.repeat(400),
  };
  const times = {};
  const crashed = [];
  for (const [label, tex] of Object.entries(payloads)) {
    const t = performance.now();
    try {
      katex.renderToString(tex, KATEX_OPTIONS);
    } catch (error) {
      crashed.push(`${label} (${error.constructor.name})`); // throwOnError: false does not catch these
    }
    times[label] = Math.round(performance.now() - t);
  }
  r.metric('katex_ms', times);
  // katex itself throws -> the page only survives if <Formula> catches it
  const guarded = /try\s*\{[^}]*renderToString/.test(mathTextSrc);
  if (crashed.length && !guarded) return fail(`katex văng lỗi với: ${crashed.join(', ')} – Formula trong MathText.js kg bắt lỗi -> cả trang bài viết trắng`);
  const worst = Math.max(...Object.values(times));
  if (worst > 1000) return warn(`chậm nhất ${worst} ms`);
  return pass(crashed.length ? `katex văng lỗi (${crashed.join(', ')}) nhưng Formula đã bắt, chậm nhất ${worst} ms` : `chậm nhất ${worst} ms`);
});

// 6) image names: no path tricks
await r.test('X7', 'Tên ảnh [hình ...] kg đi ra ngoài folder', 'Low', async () => {
  const payloads = ['[hình ../../avatars/x.jpg]', '[hình ..%2f..%2fx.png]', '[hình /etc/passwd.png]', '[hình x.svg]', '[hình https://evil.example/x.png]'];
  const leaked = payloads.filter((p) => articleFormat.parseArticleContent(p).some((b) => b.type === 'image'));
  return leaked.length ? fail(leaked.join(' | ')) : pass(`${payloads.length} payload đều bị coi là chữ`);
});

r.finish();
