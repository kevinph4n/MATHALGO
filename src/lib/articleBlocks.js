// editor dạng khối: chữ thuần <-> danh sách khối (giữ nguyên từng ký tự người viết gõ)
// DB vẫn chỉ lưu chữ thuần (cú pháp ở lib/articleFormat.js), editor khối chỉ là lớp giao diện sinh ra chữ đó

import { ENV_NAMES, IMAGE_LINE_RE, isStrayMathOpen, looksLikeProse } from './articleFormat';

// các loại khối trong bảng "+ Thêm khối" (name = chữ trên nút; khác với block.label = nhãn @ tham chiếu)
export const BLOCK_TYPES = [
  { type: 'p', name: 'Đoạn văn' },
  { type: 'h2', name: 'Tiêu đề mục' },
  { type: 'h3', name: 'Mục con' },
  { type: 'env', kind: 'definition', name: 'Định nghĩa' },
  { type: 'env', kind: 'theorem', name: 'Định lý' },
  { type: 'env', kind: 'lemma', name: 'Bổ đề' },
  { type: 'env', kind: 'corollary', name: 'Hệ quả' },
  { type: 'env', kind: 'proof', name: 'Chứng minh' },
  { type: 'env', kind: 'example', name: 'Ví dụ' },
  { type: 'env', kind: 'remark', name: 'Chú ý' },
  { type: 'math', name: 'Công thức' },
  { type: 'code', lang: 'python', name: 'Code Python' },
  { type: 'code', lang: 'cpp', name: 'Code C++' },
];

export const CODE_LANGS = [
  ['python', 'Python'],
  ['cpp', 'C++'],
  ['c', 'C'],
  ['java', 'Java'],
  ['javascript', 'JavaScript'],
  ['sql', 'SQL'],
  ['text', 'Khác (chữ thường)'],
];

// khối nào gắn được ghi chú lề
export const NOTEABLE = (block) => block.type === 'p' || block.type === 'env';

const ENV_OPEN = /^:::\s*(definition|lemma|theorem|corollary|example|remark|proof)(?![A-Za-z])\s*(.*?)\s*(?:\{#([A-Za-z0-9_-]{1,40})\})?\s*$/i;
const FENCE = /^```\s*([A-Za-z0-9+#-]{0,20})\s*$/;
const NOTE_DEF = /^\[\^([A-Za-z0-9_-]{1,32})\]:\s+(\S.*)$/;
const NOTE_REF = /\[\^([A-Za-z0-9_-]{1,32})\]/g;

let seq = 0;
export const newBlockId = () => `b${Date.now().toString(36)}${(seq += 1)}`;

export function makeBlock(spec = {}) {
  return {
    id: newBlockId(),
    type: spec.type || 'p',
    kind: spec.kind || '',
    lang: spec.lang || '',
    title: spec.title || '',
    label: spec.label || '',
    text: spec.text || '',
    name: spec.name || '',
    caption: spec.caption || '',
    oneLine: Boolean(spec.oneLine), // công thức gốc viết 1 dòng $$...$$: giữ nguyên dạng (diff phiên bản kg bị nhiễu)
  };
}

export function blockLabel(block) {
  if (block.type === 'env') return ENV_NAMES[block.kind] || block.kind;
  if (block.type === 'code') return `Code ${(CODE_LANGS.find(([v]) => v === block.lang) || [0, block.lang || ''])[1]}`;
  const found = BLOCK_TYPES.find((t) => t.type === block.type);
  if (block.type === 'image') return 'Ảnh';
  return found ? found.name : block.type;
}

// 'Định lý Fermat nhỏ' -> 'dinh-ly-fermat-nho' (nhãn để @ tham chiếu)
export function labelFromTitle(title) {
  return String(title ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

// ===== giữ mỗi khối nằm gọn trong chính nó =====
// chữ của các khối được nối lại thành 1 chuỗi rồi mới tách ra lần nữa (bấm Xem trước rồi quay lại là chạy qua đây)
// 1 dấu $$, ``` hay ::: để hở trong khối này sẽ nuốt luôn các khối phía sau, nên phải đóng lại trước khi nối

// trong khối Công thức không cần gõ $$, lỡ gõ hay dán cả $$ vào thì bỏ đi
export function cleanMath(text) {
  let s = String(text ?? '').trim();
  while (s.startsWith('$$')) s = s.slice(2).trim();
  while (s.endsWith('$$')) s = s.slice(0, -2).trim();
  return s
    .split('\n')
    .filter((line) => !/^\s*(?:\$\$)+\s*$/.test(line))
    .join('\n')
    .replace(/\$(?=\$)/g, '$ ')
    .trim();
}

// dán cả ```python ... ``` vào khối Code thì bỏ cặp ngoài, dòng ``` nằm giữa thì thêm ký tự ẩn để không đóng khối sớm
function cleanCode(text) {
  let lines = String(text ?? '').split('\n');
  if (lines.length > 1 && FENCE.test(lines[0].trim()) && lines[lines.length - 1].trim() === '```') lines = lines.slice(1, -1);
  return lines.map((line) => (line.trim() === '```' ? `\u200b${line.trim()}` : line)).join('\n');
}

// nội dung khối Định lý, Chứng minh... : bỏ dòng ::: thừa, đóng nốt ``` và ::: còn hở
function closeEnv(text) {
  const out = [];
  let level = 0;
  let inFence = false;
  for (const line of String(text ?? '').split('\n')) {
    const t = line.trim();
    if (t.startsWith('```')) inFence = !inFence;
    else if (!inFence && ENV_OPEN.test(t)) level += 1;
    else if (!inFence && t === ':::') {
      if (level === 0) continue;
      level -= 1;
    }
    out.push(line);
  }
  if (inFence) out.push('```');
  for (; level > 0; level -= 1) out.push(':::');
  return out.join('\n');
}

function closeParagraph(text) {
  const lines = text.replace(/\n{2,}/g, '\n').split('\n');
  const out = [];
  // dấu đóng bị thừa thì dính vào cuối dòng trên, vẫn còn chữ mà không mở ra khối mới
  const glue = (mark) => {
    const last = out.length ? out[out.length - 1].trim() : '';
    if (last && !last.startsWith(mark) && !last.endsWith(mark)) out[out.length - 1] = `${out[out.length - 1].trimEnd()} ${mark}`;
  };
  for (let i = 0; i < lines.length; i += 1) {
    const t = lines[i].trim();
    const rest = lines.slice(i + 1);
    const hasMore = rest.some((line) => line.trim());

    if (FENCE.test(t)) {
      const close = rest.findIndex((line) => line.trim() === '```');
      if (close >= 0) {
        out.push(...lines.slice(i, i + close + 2));
        i += close + 1;
        continue;
      }
      if (t === '```' && !hasMore && out.length) {
        glue(t);
        return out.join('\n');
      }
      out.push(...lines.slice(i), '```');
      return out.join('\n');
    }

    if (ENV_OPEN.test(t)) {
      let level = 1;
      let inFence = false;
      let close = -1;
      for (let j = 0; j < rest.length && close < 0; j += 1) {
        const u = rest[j].trim();
        if (u.startsWith('```')) inFence = !inFence;
        else if (!inFence && ENV_OPEN.test(u)) level += 1;
        else if (!inFence && u === ':::') {
          level -= 1;
          if (level === 0) close = j;
        }
      }
      if (close >= 0) {
        out.push(...lines.slice(i, i + close + 2));
        i += close + 1;
        continue;
      }
      out.push(lines[i], closeEnv(rest.join('\n')), ':::');
      return out.join('\n');
    }

    if (t.startsWith('$$') && !t.slice(2).includes('$$')) {
      const close = rest.findIndex((line) => line.trim().endsWith('$$'));
      if (close >= 0) {
        out.push(...lines.slice(i, i + close + 2));
        i += close + 1;
        continue;
      }
      if (t === '$$') {
        if (hasMore && !looksLikeProse(rest.join('\n'))) {
          out.push(...lines.slice(i), '$$');
          return out.join('\n');
        }
        glue(t);
        continue;
      }
      if (looksLikeProse(rest.join('\n'))) {
        out.push(`${lines[i].replace(/\s+$/, '')}$$`);
        continue;
      }
      out.push(...lines.slice(i), '$$');
      return out.join('\n');
    }

    out.push(lines[i]);
  }
  return out.join('\n');
}

// chữ thuần -> { blocks, notes: { id: text } }
// mỗi khối giữ nguyên chữ gốc (danh sách "- ", công thức $..$, link... nằm nguyên trong đoạn văn)
export function textToBlocks(content) {
  const lines = String(content ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  const notes = {};
  let para = [];

  const flush = () => {
    if (para.length) blocks.push(makeBlock({ type: 'p', text: para.join('\n') }));
    para = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const t = line.trim();

    const fence = FENCE.exec(t);
    if (fence) {
      flush();
      const body = [];
      let j = i + 1;
      for (; j < lines.length && lines[j].trim() !== '```'; j += 1) body.push(lines[j]);
      blocks.push(makeBlock({ type: 'code', lang: (fence[1] || 'text').toLowerCase(), text: body.join('\n') }));
      i = j;
      continue;
    }

    const env = ENV_OPEN.exec(t);
    if (env) {
      flush();
      const body = [];
      let level = 1;
      let inFence = false;
      let j = i + 1;
      for (; j < lines.length; j += 1) {
        const u = lines[j].trim();
        if (u.startsWith('```')) inFence = !inFence;
        else if (!inFence && ENV_OPEN.test(u)) level += 1;
        else if (!inFence && u === ':::') {
          level -= 1;
          if (level === 0) break;
        }
        body.push(lines[j]);
      }
      blocks.push(
        makeBlock({ type: 'env', kind: env[1].toLowerCase(), title: env[2] || '', label: env[3] || '', text: body.join('\n') }),
      );
      i = j;
      continue;
    }

    if (t.startsWith('$$')) {
      const rest = t.slice(2);
      if (rest.length >= 2 && rest.endsWith('$$') && !rest.slice(0, -2).includes('$$')) {
        flush();
        blocks.push(makeBlock({ type: 'math', text: rest.slice(0, -2).trim(), oneLine: true }));
        continue;
      }
      if (!rest.includes('$$')) {
        const body = [rest];
        let j = i + 1;
        let closed = false;
        for (; j < lines.length; j += 1) {
          const u = lines[j].trim();
          if (u.endsWith('$$')) {
            body.push(u.slice(0, -2));
            closed = true;
            break;
          }
          body.push(lines[j]);
        }
        // bài cũ đã lỡ có dòng $$ thừa thì bỏ riêng dòng đó, các đoạn phía sau tự về đúng chỗ
        if (closed && !rest && isStrayMathOpen(lines, j + 1, body.join('\n'))) {
          flush();
          continue;
        }
        if (closed) {
          flush();
          blocks.push(makeBlock({ type: 'math', text: body.join('\n').trim() }));
          i = j;
          continue;
        }
      }
    }

    const image = IMAGE_LINE_RE.exec(t.normalize('NFC'));
    if (image) {
      flush();
      blocks.push(makeBlock({ type: 'image', name: image[1], caption: image[2] || '' }));
      continue;
    }

    const note = NOTE_DEF.exec(t);
    if (note) {
      flush();
      if (!(note[1] in notes)) notes[note[1]] = note[2].trim();
      continue;
    }

    if (line.startsWith('### ')) {
      flush();
      blocks.push(makeBlock({ type: 'h3', text: line.slice(4).trim() }));
    } else if (line.startsWith('## ')) {
      flush();
      blocks.push(makeBlock({ type: 'h2', text: line.slice(3).trim() }));
    } else if (!t) {
      flush();
    } else {
      para.push(line.replace(/\s+$/, ''));
    }
  }
  flush();
  return { blocks, notes };
}

// danh sách khối -> chữ thuần (ghi chú lề xếp cuối bài theo thứ tự xuất hiện)
export function blocksToText(blocks, notes = {}) {
  const parts = [];
  for (const b of blocks) {
    if (b.type === 'p') {
      const text = closeParagraph(b.text);
      if (text.trim()) parts.push(text);
    } else if (b.type === 'h2' || b.type === 'h3') {
      parts.push(`${b.type === 'h2' ? '##' : '###'} ${b.text.replace(/\n/g, ' ').trim()}`);
    } else if (b.type === 'env') {
      const title = b.title.replace(/\n/g, ' ').trim();
      const label = b.kind !== 'proof' && b.label ? ` {#${b.label}}` : '';
      parts.push(`::: ${b.kind}${title ? ` ${title}` : ''}${label}\n${closeEnv(b.text)}\n:::`);
    } else if (b.type === 'math') {
      const tex = cleanMath(b.text);
      if (tex) parts.push(b.oneLine && !tex.includes('\n') ? `$$${tex}$$` : `$$\n${tex}\n$$`);
    } else if (b.type === 'code') {
      parts.push(`\`\`\`${b.lang || 'text'}\n${cleanCode(b.text)}\n\`\`\``);
    } else if (b.type === 'image') {
      parts.push(`[hình ${b.name}${b.caption.trim() ? ` | ${b.caption.replace(/[\]\n]/g, ' ').trim()}` : ''}]`);
    }
  }

  // ghi chú: theo thứ tự xuất hiện trong bài, ghi chú kg còn ai gọi tới thì bỏ
  const used = [];
  const text = parts.join('\n\n');
  for (const m of text.matchAll(NOTE_REF)) if (!used.includes(m[1]) && m[1] in notes) used.push(m[1]);
  const defs = used.map((id) => `[^${id}]: ${String(notes[id] ?? '').replace(/\n+/g, ' ').trim() || '…'}`);
  return defs.length ? `${text}\n\n${defs.join('\n')}` : text;
}

// id ghi chú mới chưa dùng (1, 2, 3...)
export function nextNoteId(notes, blocks) {
  const taken = new Set(Object.keys(notes));
  for (const b of blocks) for (const m of String(b.text).matchAll(NOTE_REF)) taken.add(m[1]);
  let n = 1;
  while (taken.has(String(n))) n += 1;
  return String(n);
}

// ghi chú nằm trong khối nào: [{ id, num }] theo thứ tự xuất hiện trong bài (num = số hiện cho người đọc)
export function noteLayout(blocks, notes) {
  const order = {};
  let num = 0;
  const perBlock = {};
  for (const b of blocks) {
    perBlock[b.id] = [];
    if (!NOTEABLE(b)) continue;
    for (const m of String(b.text).matchAll(NOTE_REF)) {
      const id = m[1];
      if (!(id in notes)) continue;
      if (!order[id]) {
        num += 1;
        order[id] = num;
        perBlock[b.id].push({ id, num });
      }
    }
  }
  return perBlock;
}
