// articles helpers

const GMT7_OFFSET_MS = 7 * 60 * 60 * 1000; // Vietnam: UTC+7, no daylight saving time

const pad = (n) => String(n).padStart(2, '0');

// view counts are still recorded, just not shown (too small to show off for now)
export const SHOW_VIEW_COUNT = false;

// timestamp -> GMT+7 (pure arithmetic, ssr-safe)
export function formatPostedAt(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { time: '', date: '', longDate: '', iso: '' };
  }
  const shifted = new Date(parsed.getTime() + GMT7_OFFSET_MS);
  const day = shifted.getUTCDate();
  const month = shifted.getUTCMonth();
  const year = shifted.getUTCFullYear();

  return {
    time: `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`,
    date: `${pad(day)}/${pad(month + 1)}/${year}`,
    longDate: `${day} tháng ${month + 1}, ${year}`,
    iso: parsed.toISOString(),
  };
}

// '2026-09-25' -> '25/09/2026' (date only)
export function formatDay(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''));
  if (!match) return '';
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

// timestamp -> 'tháng 10/2026' (GMT+7)
export function formatMonthYear(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const shifted = new Date(parsed.getTime() + GMT7_OFFSET_MS);
  return `tháng ${shifted.getUTCMonth() + 1}/${shifted.getUTCFullYear()}`;
}

// 1234567 -> '1,234,567' (no intl)
export function formatCount(value) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) return '0';
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// topics

// colored topics, filter order (đổi danh sách thì sửa cả supabase/article_abstract_topics.sql)
export const TOPIC_ORDER = ['Thông báo', 'AI/ML', 'Algorithms', 'Mathematics', 'Mathematical Finance', 'Programming'];

// database topic -> style (chủ đề cũ trước 21/11/2026 vẫn hiện, màu xám)
const TOPIC_VARIANTS = {
  announcement: 'announcement',
  'thông báo': 'announcement',
  'ai/ml': 'ai',
  algorithms: 'algorithms',
  mathematics: 'mathematics',
  'mathematical finance': 'finance',
  programming: 'programming',
  knowledge: 'knowledge',
  'kiến thức': 'knowledge',
  guide: 'guide',
  'hướng dẫn': 'guide',
  experience: 'experience',
  'kinh nghiệm': 'experience',
};

const TOPIC_LABELS = {
  announcement: 'Thông báo',
  ai: 'AI/ML',
  algorithms: 'Algorithms',
  mathematics: 'Mathematics',
  finance: 'Mathematical Finance', 
  programming: 'Programming',
  knowledge: 'Kiến thức',
  guide: 'Hướng dẫn',
  experience: 'Kinh nghiệm',
};

// case / accent-insensitive key
export function topicKey(topic) {
  return String(topic ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase();
}

// topic style: announcement | ai | algorithms | mathematics | programming | (cũ) knowledge | guide | experience | default
export function topicVariant(topic) {
  return TOPIC_VARIANTS[topicKey(topic)] || 'default';
}

// vietnamese label for known topics
export function topicLabel(topic) {
  return TOPIC_LABELS[TOPIC_VARIANTS[topicKey(topic)]] || String(topic ?? '').trim();
}

// filter options: 5 chủ đề chính luôn có, + chủ đề cũ nếu còn bài
export function collectTopics(articles) {
  const byKey = new Map(TOPIC_ORDER.map((label) => [topicFilterKey(label), label]));
  for (const article of articles || []) {
    const key = topicFilterKey(article.topic);
    if (key && !byKey.has(key)) byKey.set(key, topicLabel(article.topic));
  }
  const rank = (label) => {
    const index = TOPIC_ORDER.findIndex((known) => topicKey(known) === topicKey(label));
    return index === -1 ? TOPIC_ORDER.length : index;
  };
  return [...byKey.values()].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b, 'vi'),
  );
}

// filter by topic ('' = all)
export function filterByTopic(articles, topic) {
  const key = topicFilterKey(topic);
  if (!key) return articles || [];
  return (articles || []).filter((article) => topicFilterKey(article.topic) === key);
}

// "Thông báo" and "Announcement" count as the same topic
function topicFilterKey(topic) {
  return TOPIC_VARIANTS[topicKey(topic)] || topicKey(topic);
}

// author avatar

const AVATAR_COLORS = [
  '#5b6abf',
  '#c2415f',
  '#2b8a7e',
  '#b8651f',
  '#7a56c2',
  '#2f7fc4',
  '#a63d78',
  '#4a7f35',
];

// first letter of nickname ('?' if empty)
export function authorInitial(name) {
  const first = Array.from(String(name ?? '').trim())[0];
  return first ? first.toLocaleUpperCase('en') : '?';
}

// same nickname -> same color
export function avatarColor(name) {
  let hash = 5381;
  for (const ch of String(name ?? '').normalize('NFC')) {
    hash = ((hash << 5) + hash + ch.codePointAt(0)) | 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// article text

// image line: [hình ten-file.png] or [hình ten-file.png | chú thích] (also [image ...])
// file name: letters, numbers, - _ . only (no spaces / accents), png jpg jpeg webp gif
export const IMAGE_LINE_RE =
  /^\[(?:hình|hinh|image)\s+([A-Za-z0-9_-][A-Za-z0-9_.-]{0,99}\.(?:png|jpe?g|webp|gif))\s*(?:\|\s*([^\]]{0,200}?)\s*)?\]$/i;

// sidenote: [^1] trong câu, định nghĩa ở 1 dòng riêng: [^1]: nội dung
export const NOTE_REF_RE = /\[\^([A-Za-z0-9_-]{1,32})\]/g;
const NOTE_DEF_RE = /^\[\^([A-Za-z0-9_-]{1,32})\]:\s+(\S.{0,1999})$/;

// khối code ```ngon-ngu
// ===== dấu $$ bị thừa =====
// thừa 1 dòng $$ là mọi cặp phía sau ghép lệch, văn xuôi bị nuốt vào công thức
// chỉ coi là thừa khi số $$ còn lại bị lẻ và phần nằm giữa là văn xuôi, bài viết đúng thì không bị ảnh hưởng
const TEX_TEXT_RE = /\\(?:text[a-z]*|mbox|operatorname|mathrm|tag|label)\*?\s*\{[^{}]*\}/g;
const VIET_RE = /[\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u01BF\u1EA0-\u1EF9]/;
const WORDS_RE = /(?:^|\s)[A-Za-z]{2,}(?:[ ,]+[A-Za-z]{2,}){3,}/;

export function looksLikeProse(text) {
  const s = String(text ?? '').normalize('NFC').replace(TEX_TEXT_RE, ' ');
  return VIET_RE.test(s) || s.includes('**') || WORDS_RE.test(s);
}

// from là dòng ngay sau dấu $$ đóng
export function isStrayMathOpen(lines, from, body) {
  if (!looksLikeProse(body)) return false;
  let count = 0;
  let inFence = false;
  for (let i = from; i < lines.length; i += 1) {
    const t = lines[i].trim();
    if (t.startsWith('```')) inFence = !inFence;
    else if (!inFence) count += (t.replace(/\\\$/g, '').match(/\$\$/g) || []).length;
  }
  return count % 2 === 1;
}

const CODE_FENCE_RE = /^```\s*([A-Za-z0-9+#-]{0,20})\s*$/;

// block học thuật: ::: theorem Tên tuỳ chọn {#nhan}
export const ENV_NAMES = {
  definition: 'Định nghĩa',
  lemma: 'Bổ đề',
  theorem: 'Định lý',
  corollary: 'Hệ quả',
  example: 'Ví dụ',
  remark: 'Chú ý',
  proof: 'Chứng minh',
};
const ENV_OPEN_RE =
  /^:::\s*(definition|lemma|theorem|corollary|example|remark|proof)(?![A-Za-z])\s*(.*?)\s*(?:\{#([A-Za-z0-9_-]{1,40})\})?\s*$/i;

// tham chiếu chéo @nhan (kg ăn vào email a@b.com hay đường dẫn)
export const XREF_RE = /(^|[^A-Za-z0-9_.@/])@([A-Za-z0-9_-]{1,40})/g;

// danh sách đánh số: "1. ...", "2) ..." (số bắt đầu tuỳ ý, vd "3." -> danh sách bắt đầu từ 3)
const ORDERED_ITEM_RE = /^\s{0,3}(\d{1,4})[.)]\s+(\S.*)$/;

// content -> blocks (paragraph, heading h2 / h3, list ul / ol, math, image, note, code, env), katex trust: false
export function parseArticleContent(content, depth = 0) {
  const blocks = [];
  let paragraph = [];
  let list = [];
  let listKind = 'ul'; // 'ul': "- ...", 'ol': "1. ..."
  let listStart = 1;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join('\n') });
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) blocks.push(listKind === 'ol' ? { type: 'ol', start: listStart, items: list } : { type: 'ul', items: list });
    list = [];
  };

  const lines = String(content ?? '').replace(/\r\n?/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trimEnd();
    const trimmed = line.trim();

    // khối code: ```python ... ``` (giữ nguyên từng dòng, kg đọc công thức / định dạng bên trong)
    const fence = CODE_FENCE_RE.exec(trimmed);
    if (fence) {
      flushParagraph();
      flushList();
      const body = [];
      let j = i + 1;
      for (; j < lines.length; j += 1) {
        if (lines[j].trim() === '```') break;
        body.push(lines[j]);
      }
      blocks.push({ type: 'code', lang: fence[1].toLowerCase(), code: body.join('\n').slice(0, 20000) });
      i = j; // dòng ``` đóng (hoặc hết bài nếu quên đóng)
      continue;
    }

    // block: ::: theorem Tên {#nhan} ... ::: (lồng tối đa 3 tầng)
    const env = depth < 3 ? ENV_OPEN_RE.exec(trimmed) : null;
    if (env) {
      flushParagraph();
      flushList();
      const inner = [];
      let level = 1;
      let inFence = false;
      let j = i + 1;
      for (; j < lines.length; j += 1) {
        const t = lines[j].trim();
        if (t.startsWith('```')) inFence = !inFence;
        else if (!inFence && ENV_OPEN_RE.test(t)) level += 1;
        else if (!inFence && t === ':::') {
          level -= 1;
          if (level === 0) break;
        }
        inner.push(lines[j]);
      }
      blocks.push({
        type: 'env',
        kind: env[1].toLowerCase(),
        title: (env[2] || '').trim().slice(0, 120),
        label: env[3] || '',
        children: parseArticleContent(inner.join('\n'), depth + 1),
      });
      i = j; // dòng ::: đóng (hoặc hết bài nếu quên đóng)
      continue;
    }

    // display math: $$ ... $$ (one or several lines)
    if (trimmed.startsWith('$$')) {
      const rest = trimmed.slice(2);
      let tex = null;
      let end = i;
      if (rest.length >= 2 && rest.endsWith('$$') && !rest.slice(0, -2).includes('$$')) {
        tex = rest.slice(0, -2);
      } else if (!rest.includes('$$')) {
        const body = [rest];
        for (let j = i + 1; j < lines.length; j += 1) {
          const next = lines[j].trim();
          if (next.endsWith('$$')) {
            body.push(next.slice(0, -2));
            tex = body.join('\n');
            end = j;
            break;
          }
          body.push(lines[j]);
        }
      }
      // dòng $$ thừa thì bỏ riêng dòng đó, đọc tiếp như thường
      if (tex !== null && !rest && isStrayMathOpen(lines, end + 1, tex)) {
        flushParagraph();
        flushList();
        continue;
      }
      if (tex !== null) {
        flushParagraph();
        flushList();
        if (tex.trim()) blocks.push({ type: 'math', tex: tex.trim() });
        i = end;
        continue;
      }
    }

    const image = IMAGE_LINE_RE.exec(trimmed.normalize('NFC'));
    if (image && !image[1].includes('..')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'image', name: image[1], caption: image[2] || '' });
      continue;
    }

    // sidenote definition: [^ten]: nội dung (kg hiện tại chỗ, hiện ở lề cạnh chỗ gọi [^ten])
    const note = NOTE_DEF_RE.exec(trimmed);
    if (note) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'note', id: note[1], text: note[2].trim() });
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      flushList();
    } else if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
    } else if (line.startsWith('## ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
    } else if (line.startsWith('- ')) {
      flushParagraph();
      if (list.length && listKind !== 'ul') flushList();
      listKind = 'ul';
      list.push(line.slice(2).trim());
    } else if (
      ORDERED_ITEM_RE.test(line) &&
      // giữa 1 đoạn văn thì chỉ "1." mới mở danh sách (dòng "2024. Năm đó..." trong đoạn văn vẫn là chữ thường)
      (list.length > 0 || paragraph.length === 0 || ORDERED_ITEM_RE.exec(line)[1] === '1')
    ) {
      const [, number, item] = ORDERED_ITEM_RE.exec(line);
      flushParagraph();
      if (list.length && listKind !== 'ol') flushList();
      if (!list.length) {
        listKind = 'ol';
        listStart = Number(number);
      }
      list.push(item.trim());
    } else if (list.length) {
      // dòng nối của mục trước (chưa có dòng trống): vẫn thuộc mục đó, xuống dòng y như gõ
      list[list.length - 1] += `\n${trimmed}`;
    } else {
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

// closing delimiter index, or -1
function findMathClose(s, from, display) {
  // '$ x$' is not math (keeps '5$ and 10$' as text)
  if (!display && (from >= s.length || /\s/.test(s[from]))) return -1;
  for (let j = from; j < s.length; j += 1) {
    if (s[j] === '\\') {
      j += 1; // skip escaped char: \$ \{ \\ ...
    } else if (s[j] === '$') {
      if (display) {
        if (s[j + 1] === '$') return j > from ? j : -1;
      } else {
        return j > from && !/\s/.test(s[j - 1]) ? j : -1;
      }
    }
  }
  return -1;
}

// line -> text / math tokens, \$ = literal dollar
export function splitMath(text) {
  const s = String(text ?? '');
  const parts = [];
  let buffer = '';
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\' && s[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }
    if (ch === '$') {
      const display = s[i + 1] === '$';
      const size = display ? 2 : 1;
      const close = findMathClose(s, i + size, display);
      if (close !== -1) {
        if (buffer) parts.push({ type: 'text', value: buffer });
        buffer = '';
        parts.push({ type: 'math', value: s.slice(i + size, close).trim(), display });
        i = close + size;
        continue;
      }
    }
    buffer += ch;
    i += 1;
  }
  if (buffer) parts.push({ type: 'text', value: buffer });
  return parts;
}

// positive integer id only (?id=12)
export function parseArticleId(search) {
  const raw = new URLSearchParams(search || '').get('id');
  return raw && /^\d{1,15}$/.test(raw) ? raw : null;
}

// ===== đường dẫn bài viết =====
// bài:          /articles/12            (bản mới nhất)
// 1 phiên bản:  /articles/12/v/1.1.0    (bất biến, dùng để trích dẫn)
// trang tĩnh do plugins/articles-static sinh lúc build; bài chưa có trang tĩnh (mới đăng, nháp, đã rút)
// vẫn mở được: vercel.json chuyển về 404.html -> src/theme/NotFound nhận ra đường dẫn -> tải bài bằng JS
// link cũ /articles/read?id=12&v=1.1.0: vercel.json chuyển 301 sang đường dẫn mới
const ARTICLE_PATH_RE = /^\/articles\/(\d{1,15})(?:\/v\/(\d{1,6}\.\d{1,6}\.\d{1,6}))?\/?$/;
const VERSION_ONLY_RE = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;

export function articlePath(id, version) {
  const base = `/articles/${id}`;
  return version ? `${base}/v/${version}` : base;
}

// pathname + search -> { id, version } (id null: kg phải đường dẫn bài)
export function parseArticleLocation(pathname, search) {
  const match = ARTICLE_PATH_RE.exec(pathname || '');
  if (match) return { id: match[1], version: match[2] || '' };
  if (/^\/articles\/read\/?$/.test(pathname || '')) {
    const raw = new URLSearchParams(search || '').get('v') || '';
    return { id: parseArticleId(search), version: VERSION_ONLY_RE.test(raw) ? raw : '' };
  }
  return { id: null, version: '' };
}

// heading text -> url id: '## Bổ đề $a^2$' -> 'bo-de'
export function slugifyHeading(text) {
  return String(text ?? '')
    .replace(/\$[^$]*\$/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

// '[chữ](https://..)' -> 'chữ', bỏ [^1] (xem trước của tham chiếu chéo)
function previewText(text) {
  return String(text ?? '')
    .replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1')
    .replace(new RegExp(NOTE_REF_RE.source, 'g'), '')
    .slice(0, 300);
}

// full article: blocks + mục lục + sidenote + đánh số block + tham chiếu chéo
export function parseArticleDocument(content) {
  // định nghĩa sidenote ([^1]: ...) ở đâu cũng được, kể cả trong block
  const defs = new Map();
  const strip = (list) =>
    list.filter((block) => {
      if (block.type === 'note') {
        if (!defs.has(block.id)) defs.set(block.id, block.text);
        return false;
      }
      if (block.type === 'env') block.children = strip(block.children);
      return true;
    });
  const blocks = strip(parseArticleContent(content));

  const walk = (list, fn) => {
    for (const block of list) {
      fn(block);
      if (block.type === 'env') walk(block.children, fn);
    }
  };

  // mục lục: chỉ ## / ### ở ngoài cùng
  const usedIds = new Map();
  const uniqueId = (base) => {
    const count = (usedIds.get(base) || 0) + 1;
    usedIds.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };
  const headings = [];
  for (const block of blocks) {
    if (block.type !== 'h2' && block.type !== 'h3') continue;
    block.id = uniqueId(slugifyHeading(block.text) || 'muc');
    headings.push({ id: block.id, level: block.type === 'h2' ? 2 : 3, text: block.text });
  }

  // đánh số block: Định nghĩa / Bổ đề / Định lý... dùng chung 1 bộ đếm, reset ở mỗi ##
  // mục thứ 3 (## thứ 3) -> 3.1, 3.2...; trước ## đầu tiên -> 1, 2...
  const refs = {};
  let section = 0;
  let counter = 0;
  const number = (list) => {
    for (const block of list) {
      if (block.type === 'h2') {
        section += 1;
        counter = 0;
      }
      if (block.type !== 'env') continue;
      block.name = ENV_NAMES[block.kind] || block.kind;
      if (block.kind !== 'proof') {
        counter += 1;
        block.number = section ? `${section}.${counter}` : String(counter);
      }
      const base = block.label
        ? `ref-${block.label}`
        : block.number
          ? `${block.kind}-${block.number.replace('.', '-')}`
          : '';
      if (base) block.id = uniqueId(base);
      if (block.label && block.number && !refs[block.label]) {
        const first = block.children.find((child) => child.type === 'p');
        refs[block.label] = {
          id: block.id,
          display: `${block.name} ${block.number}`,
          title: block.title,
          preview: first ? previewText(first.text) : '',
        };
      }
      number(block.children);
    }
  };
  number(blocks);

  // sidenote: đánh số theo thứ tự xuất hiện (chỉ đếm [^ten] ngoài công thức)
  const notes = {};
  let num = 0;
  const visit = (text) => {
    const plain = splitMath(text)
      .filter((part) => part.type === 'text')
      .map((part) => part.value)
      .join(' ');
    for (const match of plain.matchAll(NOTE_REF_RE)) {
      const id = match[1];
      if (defs.has(id) && !notes[id]) {
        num += 1;
        notes[id] = { num, text: defs.get(id) };
      }
    }
  };
  walk(blocks, (block) => {
    if (block.type === 'ul' || block.type === 'ol') block.items.forEach(visit);
    else if (block.type === 'p') visit(block.text);
  });

  return { blocks, headings, notes, refs };
}
