import React, { createContext, useContext, useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import 'katex/dist/katex.min.css';
import { NOTE_REF_RE, XREF_RE, splitMath } from '../../lib/articleFormat';
import { texHtml } from '../../lib/texRender';
import { InlineMarkdown } from '../Markdown';
import { CODE_SPAN_RE, codeSpanText } from '../../lib/markdown';
import styles from './styles.module.css';

const KATEX_OPTIONS = {
  throwOnError: false, // 1 lệnh lạ thì chỉ lệnh đó đỏ, hỏng cả công thức thì hiện chữ gốc (lib/texRender.js)
  trust: false, // no \href, \includegraphics, raw html
  strict: 'ignore', // vietnamese text inside \text{...}
  output: 'html',
};

// one latex formula (katex)
// very deep input (thousands of nested {}) makes katex throw past throwOnError -> show the raw text, keep the page alive
// as: thẻ bọc ngoài. Công thức $$..$$ nằm GIỮA đoạn văn / mục danh sách / ghi chú phải dùng 'span' (CSS display: block):
// <div> trong <p> là HTML sai, trình duyệt tự sửa lại -> trang tĩnh lệch với React (lỗi hydration #418, cả trang vẽ lại)
export function Formula({ tex, display = false, className, as }) {
  const html = useMemo(() => texHtml(tex, { ...KATEX_OPTIONS, displayMode: display }), [tex, display]);
  const Tag = as || (display ? 'div' : 'span');
  if (html === null) {
    return (
      <Tag className={className}>
        <code>{tex}</code>
      </Tag>
    );
  }
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

// links inside this site open in the same tab:
//   [Roadmap](/roadmap)  or  [Roadmap](https://mathalgo.com/roadmap)
// other https links open in a new tab (handled by InlineMarkdown)
const SITE_LINK_RE = /\[([^\]\n]+)\]\(((?:https:\/\/(?:www\.)?mathalgo\.com)?\/(?!\/)[A-Za-z0-9_./#?=&%-]*)\)/g;

function toSitePath(href) {
  return href.replace(/^https:\/\/(?:www\.)?mathalgo\.com/, '') || '/';
}

// bài đang hiển thị: { notes: { ten: { num, text } }, refs: { nhan: { id, display, title, preview } } } (ArticleBody cấp)
export const SidenoteContext = createContext(null);

// [^ten] -> số nhỏ + chú thích bên lề (màn hình rộng) / bấm số để mở (điện thoại)
function SidenoteRef({ id, raw }) {
  const doc = useContext(SidenoteContext);
  const [open, setOpen] = useState(false);
  const note = doc && doc.notes && doc.notes[id];
  if (!note) return raw;
  // bản PDF không bấm mở được, số trỏ xuống mục Chú thích cuối bài
  if (doc.paper) {
    return (
      <sup>
        <a href={`#paper-note-${note.num}`}>{note.num}</a>
      </sup>
    );
  }
  return (
    <span className={styles.snWrap}>
      <button
        type="button"
        className={styles.snRef}
        aria-expanded={open}
        aria-label={`Chú thích ${note.num}`}
        onClick={() => setOpen((current) => !current)}>
        {note.num}
      </button>
      <span className={clsx(styles.sidenote, open && styles.sidenoteOpen)} role="note">
        <span className={styles.snNum}>{note.num}</span>
        <MathText text={note.text} sidenotes={false} />
      </span>
    </span>
  );
}

// @nhan -> "Định lý 3.1", bấm nhảy tới block, rê chuột xem nội dung (nhãn kg có trong bài: giữ nguyên chữ)
function CrossRef({ label, raw }) {
  const doc = useContext(SidenoteContext);
  const ref = doc && doc.refs && doc.refs[label];
  if (!ref) return raw;
  if (doc.paper) return <a href={`#${ref.id}`}>{ref.display}</a>;
  return (
    <a href={`#${ref.id}`} className={styles.xref}>
      {ref.display}
      <span className={styles.xrefTip} role="tooltip">
        <strong>
          {ref.display}
          {ref.title ? ` (${ref.title})` : ''}.
        </strong>{' '}
        <MathText text={ref.preview} sidenotes={false} xrefs={false} />
      </span>
    </a>
  );
}

// ===== chữ có định dạng: **đậm**, *nghiêng*, $công thức$, [link](...), [^ghi chú], @tham chiếu =====
// cách làm: thay công thức / link trong web / ghi chú / tham chiếu bằng 1 "ký hiệu giữ chỗ" trước,
// rồi mới tìm **đậm** *nghiêng* trên CẢ CÂU, cuối cùng đổi ký hiệu về lại thành phần tương ứng.
// nhờ vậy *nghiêng có $x$ ở giữa* hay **đậm có [link](/x)** vẫn đúng (cắt câu trước thì dấu * bị tách đôi).
// ký hiệu giữ chỗ dùng ký tự Unicode vùng riêng (U+E000, U+E001): người viết bình thường kg gõ ra được
const ATOM_RE = /(\d+)/g;
const ATOM_STRAY_RE = /[]/g;

function protectAtoms(text, { sidenotes, xrefs }) {
  const atoms = [];
  const put = (atom) => `${atoms.push(atom) - 1}`;
  // ký tự vùng riêng có sẵn trong chữ (dán từ đâu đó): bỏ đi để kg giả được ký hiệu
  // code trong dòng `...` giữ chỗ TRƯỚC TIÊN: bên trong code thì $ * @ [^..] là chữ thường, kg phải công thức / định dạng
  const withCode = String(text ?? '')
    .replace(ATOM_STRAY_RE, '')
    .replace(new RegExp(CODE_SPAN_RE.source, 'g'), (m, run, content) => put({ kind: 'code', value: codeSpanText(content) }));
  let s = '';
  for (const part of splitMath(withCode)) {
    s += part.type === 'math' ? put({ kind: 'math', tex: part.value, display: part.display }) : part.value;
  }
  s = s.replace(new RegExp(SITE_LINK_RE.source, 'g'), (m, label, href) => put({ kind: 'site', label, href }));
  if (sidenotes) s = s.replace(new RegExp(NOTE_REF_RE.source, 'g'), (m, id) => put({ kind: 'note', id, raw: m }));
  if (xrefs) {
    s = s.replace(new RegExp(XREF_RE.source, 'g'), (m, before, label) => before + put({ kind: 'xref', label, raw: `@${label}` }));
  }
  return { text: s, atoms };
}

// chữ thường (đã qua **đậm** *nghiêng*) -> đổi ký hiệu giữ chỗ về công thức / link / ghi chú / tham chiếu
function makeRenderText(atoms) {
  const renderText = (value, key) => {
    const nodes = [];
    let last = 0;
    for (const m of String(value).matchAll(ATOM_RE)) {
      if (m.index > last) nodes.push(value.slice(last, m.index));
      const atom = atoms[Number(m[1])];
      const k = `${key}a${m.index}`;
      if (!atom) nodes.push('');
      else if (atom.kind === 'code') nodes.push(<code key={k}>{atom.value}</code>);
      else if (atom.kind === 'math') {
        nodes.push(
          <Formula key={k} tex={atom.tex} display={atom.display} as="span" className={atom.display ? styles.mathInlineDisplay : undefined} />,
        );
      } else if (atom.kind === 'site') {
        nodes.push(
          <Link key={k} to={toSitePath(atom.href)}>
            <InlineMarkdown text={atom.label} renderText={renderText} />
          </Link>,
        );
      } else if (atom.kind === 'note') nodes.push(<SidenoteRef key={k} id={atom.id} raw={atom.raw} />);
      else if (atom.kind === 'xref') nodes.push(<CrossRef key={k} label={atom.label} raw={atom.raw} />);
      last = m.index + m[0].length;
    }
    if (last < value.length) nodes.push(value.slice(last));
    return <React.Fragment key={key}>{nodes}</React.Fragment>;
  };
  return renderText;
}

// text with $inline$ / $$display$$ math + **bold** / *italic* / [link](...) + [^sidenote] + @ref (no html, text is escaped by react)
// sidenotes: [^ten], xrefs: @nhan (tắt khi đang nằm trong 1 link khác, vd mục lục, để kg lồng link)
export default function MathText({ text, sidenotes = true, xrefs = true }) {
  const { text: protectedText, atoms } = useMemo(() => protectAtoms(text, { sidenotes, xrefs }), [text, sidenotes, xrefs]);
  const renderText = useMemo(() => makeRenderText(atoms), [atoms]);
  return <InlineMarkdown text={protectedText} links showHost renderText={renderText} />;
}
