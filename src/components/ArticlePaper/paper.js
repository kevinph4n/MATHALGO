import { parseArticleDocument, slugifyHeading } from '../../lib/articleFormat';

// id trong bản in có tiền tố riêng để không trùng với id của trang đang đọc
export const ANCHOR = 'paper-';

// ký tự điều khiển và ký tự đảo chiều chữ, dùng để giả tên tác giả hay tên file
const HIDDEN_RE = /[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

export function cleanLine(text) {
  return String(text ?? '')
    .replace(HIDDEN_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// chỉ còn a-z, 0-9, dấu chấm và gạch ngang nên không chèn được đường dẫn hay đuôi file lạ
export function paperFileName(id, version, title) {
  const safeId = String(id).replace(/\D/g, '');
  const safeVersion = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version || '') ? `v${version}` : '';
  const full = slugifyHeading(title);
  // slug dài bị cắt ở 60 ký tự, bỏ luôn chữ bị cắt dở
  const slug = full.length < 60 ? full : full.slice(0, full.lastIndexOf('-') + 1 || 60).replace(/-$/, '');
  return `MathAlgo-${safeId}${safeVersion}${slug ? `-${slug}` : ''}`;
}

export function sha256Of(info, version) {
  const row = ((info && info.versions) || []).find((v) => v.version === version);
  const value = String((row && row.sha256) || '').toLowerCase();
  return /^[0-9a-f]{64}$/.test(value) ? value : '';
}

// tác giả đã tự đánh số tiêu đề thì thôi, không đánh số chồng lên
const NUMBERED_RE = /^(?:\d+|[ivx]+|[a-z])\s*[.):]|^\d+\s|^(?:phần|chương|mục|bước)\s+\d/i;

export function paperDocument(content) {
  const doc = parseArticleDocument(content);
  const autoNumber = !doc.headings.some((h) => NUMBERED_RE.test(h.text));
  let section = 0;
  let sub = 0;

  const walk = (blocks, top) => {
    for (const block of blocks) {
      if (block.id) block.id = ANCHOR + block.id;
      if (top && autoNumber && block.type === 'h2') {
        section += 1;
        sub = 0;
        block.number = String(section);
      } else if (top && autoNumber && block.type === 'h3' && section) {
        sub += 1;
        block.number = `${section}.${sub}`;
      }
      if (block.type === 'env') walk(block.children, false);
    }
  };
  walk(doc.blocks, true);

  const refs = {};
  for (const [label, ref] of Object.entries(doc.refs)) refs[label] = { ...ref, id: ANCHOR + ref.id };
  return { ...doc, refs };
}
