// tiny safe markdown parser (no html): returns plain tokens, rendered by components/Markdown
import { checkExternalLink } from './linkSafety';

// code trong dòng (giống Markdown chuẩn / CommonMark):
//   `x+1`            -> code
//   `` a`b ``        -> mở bằng N dấu ` thì phải đóng bằng đúng N dấu ` -> viết được dấu ` bên trong code
//   ``  (đứng lẻ)    -> chữ thường, kg nuốt đoạn phía sau (trước đây `` làm mất **đậm** ở sau nó)
// (?<![`\\]): kg bắt đầu giữa 1 chuỗi dấu ` hoặc sau \ (\` = dấu ` thường)
// nhóm tên (?<run>): ghép vào INLINE_RE bên dưới vẫn trỏ đúng (\1 sẽ trỏ nhầm nhóm khác)
export const CODE_SPAN_RE = /(?<![`\\])(?<run>`+)(?!`)([^\n]*?[^`\n])\k<run>(?!`)/g;

// `` ` `` -> "`": bỏ 1 dấu cách ở 2 đầu nếu có cả 2 bên (để viết code bắt đầu / kết thúc bằng dấu `)
export function codeSpanText(content) {
  const s = String(content);
  return s.length > 2 && s.startsWith(' ') && s.endsWith(' ') && s.trim() ? s.slice(1, -1) : s;
}

const INLINE_RE = new RegExp(
  [
    /\\([\\*`[\]_])/.source,
    /\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/.source,
    /\*\*(?=\S)([\s\S]*?\S)\*\*/.source,
    /\*(?=\S)([\s\S]*?\S)\*/.source,
    CODE_SPAN_RE.source,
    /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/.source,
  ].join('|'),
  'g',
);

// inline tokens: text | bold | italic | boldItalic | code | link | blockedLink (link kg an toàn: hiện chữ, kg bấm được)
export function parseInline(text, options = {}) {
  const source = String(text ?? '');
  const tokens = [];
  let last = 0;
  const re = new RegExp(INLINE_RE.source, 'g'); // own regex: parseInline is recursive

  const pushText = (value) => {
    if (!value) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'text') prev.value += value;
    else tokens.push({ type: 'text', value });
  };

  let match;
  while ((match = re.exec(source)) !== null) {
    const [whole, escaped, boldItalic, bold, italic, , code, linkText, linkUrl] = match;
    const disabled = (code !== undefined && !options.code) || (linkText !== undefined && !options.links);
    pushText(source.slice(last, match.index));

    if (escaped !== undefined) pushText(escaped);
    else if (disabled) pushText(whole);
    else if (boldItalic !== undefined) tokens.push({ type: 'boldItalic', children: parseInline(boldItalic, options) });
    else if (bold !== undefined) tokens.push({ type: 'bold', children: parseInline(bold, options) });
    else if (italic !== undefined) tokens.push({ type: 'italic', children: parseInline(italic, options) });
    else if (code !== undefined) tokens.push({ type: 'code', value: codeSpanText(code) });
    else {
      const check = checkExternalLink(linkUrl);
      const children = parseInline(linkText, { ...options, links: false });
      tokens.push(
        check.ok
          ? { type: 'link', href: linkUrl, host: check.host, children }
          : { type: 'blockedLink', reason: check.reason, children },
      );
    }

    last = match.index + whole.length;
  }
  pushText(source.slice(last));
  return tokens;
}

// non-empty lines (cv bullets)
export function splitLines(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

// block tokens: paragraph | list
export function parseBlocks(text) {
  const blocks = [];
  let current = null;

  for (const raw of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const item = /^\s*[-*]\s+(.*)$/.exec(line);

    if (!line.trim()) {
      current = null;
    } else if (item) {
      if (!current || current.type !== 'list') {
        current = { type: 'list', items: [] };
        blocks.push(current);
      }
      current.items.push(item[1]);
    } else {
      if (!current || current.type !== 'paragraph') {
        current = { type: 'paragraph', lines: [] };
        blocks.push(current);
      }
      current.lines.push(line.trim());
    }
  }
  return blocks;
}
