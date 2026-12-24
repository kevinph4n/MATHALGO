// Neo vị trí & tô màu highlight an toàn trên DOM (chữ thường, <code>, <strong>, KaTeX)
// - Dùng TextQuoteSelector (exact + prefix + suffix + fallback_start) để bền khi bài sửa nhẹ
// - Luôn unwrap() trả DOM về nguyên trạng trước khi tô lại hoặc khi rời trang (an toàn với React)

const CONTEXT_LEN = 48;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'BUTTON']);

export const MARK_ATTR = 'data-rn-id';
export const IDS_ATTR = 'data-rn-ids';
export const COLOR_ATTR = 'data-rn-color';
export const BADGE_ATTR = 'data-rn-badge';
export const UI_ATTR = 'data-rn-ui';

function shouldSkipElement(el) {
  if (!el || el.nodeType !== 1) return false;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.hasAttribute(BADGE_ATTR) || el.hasAttribute(UI_ATTR)) return true;
  if (el.classList && el.classList.contains('katex-mathml')) return true;
  return false;
}

function getSkippedAncestor(node, root) {
  let cur = node && node.nodeType === 1 ? node : node ? node.parentElement : null;
  while (cur && cur !== root) {
    if (shouldSkipElement(cur)) return cur;
    cur = cur.parentElement;
  }
  return null;
}

function getKatexAncestor(node, root) {
  let cur = node && node.nodeType === 1 ? node : node ? node.parentElement : null;
  while (cur && cur !== root) {
    if (cur.classList && cur.classList.contains('katex') && !cur.classList.contains('katex-display')) {
      return cur;
    }
    if (cur.classList && cur.classList.contains('katex-display')) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

// duyệt toàn bộ text node hợp lệ trong container và lập chỉ mục offset [start, end)
function collectTextSegments(container) {
  const segments = [];
  let fullText = '';

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      if (getSkippedAncestor(node, container)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let node = walker.nextNode();
  while (node) {
    const start = fullText.length;
    const text = node.nodeValue;
    fullText += text;
    segments.push({
      node,
      start,
      end: start + text.length,
      katexEl: getKatexAncestor(node, container),
    });
    node = walker.nextNode();
  }

  return { segments, fullText };
}

function pointToGlobalOffset(container, node, offset, segments) {
  if (!node || !container.contains(node)) return null;

  // nếu điểm chọn rơi đúng vào text node đã index
  if (node.nodeType === 3) {
    const seg = segments.find((s) => s.node === node);
    if (seg) return seg.start + Math.min(Math.max(offset, 0), seg.node.nodeValue.length);
  }

  // nếu điểm chọn nằm trên element (vd double-click / kéo qua thẻ <code> / KaTeX)
  try {
    const probe = document.createRange();
    probe.setStart(container, 0);
    probe.setEnd(node, offset);
    for (const seg of segments) {
      const cmp = probe.comparePoint(seg.node, 0);
      if (cmp > 0) return seg.start;
      const cmpEnd = probe.comparePoint(seg.node, seg.node.nodeValue.length);
      if (cmpEnd >= 0) {
        // node nằm cắt qua seg -> ước lượng bằng độ dài text của đoạn nằm trước probe
        const cut = document.createRange();
        cut.setStart(seg.node, 0);
        cut.setEnd(node, offset);
        return seg.start + Math.min(cut.toString().length, seg.node.nodeValue.length);
      }
    }
    return segments.length > 0 ? segments[segments.length - 1].end : 0;
  } catch {
    return null;
  }
}

// tính rect đại diện cho vùng đang chọn để đặt thanh công cụ nổi
function getSelectionRect(range) {
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 || r.height > 0);
  if (rects.length === 0) return range.getBoundingClientRect();
  let top = Infinity;
  let bottom = -Infinity;
  let left = Infinity;
  let right = -Infinity;
  for (const r of rects) {
    if (r.top < top) top = r.top;
    if (r.bottom > bottom) bottom = r.bottom;
    if (r.left < left) left = r.left;
    if (r.right > right) right = r.right;
  }
  const first = rects[0];
  return {
    top,
    bottom,
    left,
    right,
    width: right - left,
    height: bottom - top,
    anchorX: Math.min(Math.max((first.left + first.right) / 2, left + 24), right),
    firstTop: first.top,
    lastBottom: rects[rects.length - 1].bottom,
  };
}

// lấy vùng bôi đen hiện tại trong container dưới dạng TextQuoteSelector
export function captureSelection(container) {
  if (!container || typeof window === 'undefined') return null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

  const range = sel.getRangeAt(0);
  if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
    return null;
  }
  if (getSkippedAncestor(range.startContainer, container) || getSkippedAncestor(range.endContainer, container)) {
    return null;
  }

  const { segments, fullText } = collectTextSegments(container);
  if (segments.length === 0) return null;

  const rawStart = pointToGlobalOffset(container, range.startContainer, range.startOffset, segments);
  const rawEnd = pointToGlobalOffset(container, range.endContainer, range.endOffset, segments);
  if (rawStart === null || rawEnd === null || rawEnd <= rawStart) return null;

  // cắt khoảng trắng thừa ở 2 đầu vùng bôi để neo sạch và không dư khoảng trắng
  let start = rawStart;
  let end = rawEnd;
  while (start < end && /\s/.test(fullText[start])) start += 1;
  while (end > start && /\s/.test(fullText[end - 1])) end -= 1;
  if (end <= start) return null;

  const exact = fullText.slice(start, end);
  if (!exact.trim()) return null;

  const prefix = fullText.slice(Math.max(0, start - CONTEXT_LEN), start);
  const suffix = fullText.slice(end, Math.min(fullText.length, end + CONTEXT_LEN));
  const rect = getSelectionRect(range);

  return {
    exact: exact.slice(0, 5000),
    prefix,
    suffix,
    fallback_start: start,
    rect,
  };
}

function commonSuffixLen(a, b) {
  let i = 0;
  const max = Math.min(a.length, b.length);
  while (i < max && a[a.length - 1 - i] === b[b.length - 1 - i]) i += 1;
  return i;
}

function commonPrefixLen(a, b) {
  let i = 0;
  const max = Math.min(a.length, b.length);
  while (i < max && a[i] === b[i]) i += 1;
  return i;
}

// tìm lại [start, end) khớp nhất trong fullText
export function findAnchorRange(fullText, anchor) {
  const exact = anchor.exact;
  if (!exact || !fullText) return null;

  const prefix = anchor.prefix || '';
  const suffix = anchor.suffix || '';
  const fallback = Number.isInteger(anchor.fallback_start) ? anchor.fallback_start : null;

  // 1) khớp nhanh đúng fallback_start
  if (fallback !== null && fullText.slice(fallback, fallback + exact.length) === exact) {
    const pre = fullText.slice(Math.max(0, fallback - prefix.length), fallback);
    const suf = fullText.slice(fallback + exact.length, fallback + exact.length + suffix.length);
    const okPre = !prefix || commonSuffixLen(pre, prefix) >= Math.min(6, prefix.length);
    const okSuf = !suffix || commonPrefixLen(suf, suffix) >= Math.min(6, suffix.length);
    if (okPre && okSuf) return { start: fallback, end: fallback + exact.length };
  }

  // 2) tìm mọi vị trí xuất hiện chính xác rồi chấm điểm bằng prefix/suffix + độ gần fallback
  const candidates = [];
  let pos = fullText.indexOf(exact);
  while (pos !== -1) {
    const pre = fullText.slice(Math.max(0, pos - prefix.length), pos);
    const suf = fullText.slice(pos + exact.length, pos + exact.length + suffix.length);
    const score = commonSuffixLen(pre, prefix) + commonPrefixLen(suf, suffix);
    const dist = fallback !== null ? Math.abs(pos - fallback) : pos;
    candidates.push({ start: pos, end: pos + exact.length, score, dist });
    pos = fullText.indexOf(exact, pos + 1);
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.dist - b.dist));
    return { start: candidates[0].start, end: candidates[0].end };
  }

  // 3) fallback: co giãn khoảng trắng nếu bài viết được format lại dòng
  const tokens = exact.trim().split(/\s+/).filter(Boolean);
  if (tokens.length > 0 && tokens.length <= 200) {
    const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(escaped.join('\\s+'), 'g');
    let match = re.exec(fullText);
    const fuzzy = [];
    while (match) {
      const start = match.index;
      const end = start + match[0].length;
      const pre = fullText.slice(Math.max(0, start - prefix.length), start);
      const suf = fullText.slice(end, end + suffix.length);
      const score = commonSuffixLen(pre, prefix) + commonPrefixLen(suf, suffix);
      const dist = fallback !== null ? Math.abs(start - fallback) : start;
      fuzzy.push({ start, end, score, dist });
      if (fuzzy.length > 20) break;
      match = re.exec(fullText);
    }
    if (fuzzy.length > 0) {
      fuzzy.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.dist - b.dist));
      return { start: fuzzy[0].start, end: fuzzy[0].end };
    }
  }

  return null;
}

// xoá toàn bộ highlight & badge đã chèn để trả DOM về nguyên trạng
export function unwrapHighlights(container) {
  if (!container) return;

  const badges = container.querySelectorAll(`[${BADGE_ATTR}]`);
  for (const badge of badges) {
    badge.remove();
  }

  const parents = new Set();
  const marks = Array.from(container.querySelectorAll(`mark[${MARK_ATTR}]`));
  for (let i = marks.length - 1; i >= 0; i -= 1) {
    const mark = marks[i];
    const parent = mark.parentNode;
    if (!parent) continue;
    parents.add(parent);
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
  }

  const katexNodes = container.querySelectorAll(`.rn-katex-hl, [${MARK_ATTR}].katex, [${MARK_ATTR}].katex-display`);
  for (const el of katexNodes) {
    el.classList.remove('rn-katex-hl', 'rn-active-pulse');
    el.removeAttribute(MARK_ATTR);
    el.removeAttribute(IDS_ATTR);
    el.removeAttribute(COLOR_ATTR);
  }

  for (const parent of parents) {
    try {
      parent.normalize();
    } catch {
      // ignore detached node
    }
  }
}

// áp dụng tất cả highlights/notes lên DOM; trả về Set id những mục KHÔNG tìm thấy đoạn gốc
export function applyHighlights(container, items, { activeId = null } = {}) {
  const unmatchedIds = new Set();
  if (!container) return unmatchedIds;

  unwrapHighlights(container);
  if (!Array.isArray(items) || items.length === 0) return unmatchedIds;

  const { segments, fullText } = collectTextSegments(container);
  if (segments.length === 0) {
    for (const item of items) unmatchedIds.add(item.id);
    return unmatchedIds;
  }

  const resolved = [];
  for (const item of items) {
    const range = findAnchorRange(fullText, item);
    if (!range) {
      unmatchedIds.add(item.id);
      continue;
    }
    resolved.push({ item, start: range.start, end: range.end });
  }

  if (resolved.length === 0) return unmatchedIds;

  // lưu node cuối cùng được tô của từng item để gắn số mũ (1)
  const lastElementById = new Map();
  const katexCoveredBy = new Map(); // katexEl -> array of item

  for (const seg of segments) {
    const covering = resolved.filter((r) => r.start < seg.end && r.end > seg.start);
    if (covering.length === 0) continue;

    // công thức KaTeX: không cắt nhỏ span bên trong, chỉ đánh dấu trực tiếp lên node .katex
    if (seg.katexEl) {
      const list = katexCoveredBy.get(seg.katexEl) || [];
      for (const r of covering) {
        if (!list.includes(r.item)) list.push(r.item);
        lastElementById.set(r.item.id, seg.katexEl);
      }
      katexCoveredBy.set(seg.katexEl, list);
      continue;
    }

    // thu thập mọi mốc cắt (relative offset) trong text node này
    const nodeLen = seg.node.nodeValue.length;
    const cuts = new Set([0, nodeLen]);
    for (const r of covering) {
      const s = Math.max(0, r.start - seg.start);
      const e = Math.min(nodeLen, r.end - seg.start);
      if (e > s) {
        cuts.add(s);
        cuts.add(e);
      }
    }
    const points = Array.from(cuts).sort((a, b) => a - b);
    if (points.length < 2) continue;

    const parent = seg.node.parentNode;
    if (!parent) continue;

    const frag = document.createDocumentFragment();
    const text = seg.node.nodeValue;

    for (let i = 0; i < points.length - 1; i += 1) {
      const s = points[i];
      const e = points[i + 1];
      if (e <= s) continue;
      const chunkText = text.slice(s, e);
      const gStart = seg.start + s;
      const gEnd = seg.start + e;
      const activeHits = covering.filter((r) => r.start <= gStart && r.end >= gEnd);

      if (activeHits.length === 0) {
        frag.appendChild(document.createTextNode(chunkText));
        continue;
      }

      // ưu tiên hiển thị màu của mục đang mở, tiếp theo là mục có note mới nhất, hoặc highlight mới nhất
      const sortedHits = [...activeHits].sort((a, b) => {
        if (activeId) {
          if (a.item.id === activeId) return 1;
          if (b.item.id === activeId) return -1;
        }
        const aHasNote = Boolean(a.item.note);
        const bHasNote = Boolean(b.item.note);
        if (aHasNote !== bHasNote) return aHasNote ? 1 : -1;
        return (Date.parse(a.item.created_at) || 0) - (Date.parse(b.item.created_at) || 0);
      });
      const primary = sortedHits[sortedHits.length - 1].item;

      const mark = document.createElement('mark');
      mark.className = 'rn-mark';
      if (primary.id === activeId) mark.classList.add('rn-mark-active');
      if (activeHits.some((h) => h.item.note)) mark.classList.add('rn-mark-noted');
      mark.setAttribute(MARK_ATTR, primary.id);
      mark.setAttribute(IDS_ATTR, activeHits.map((h) => h.item.id).join(','));
      mark.setAttribute(COLOR_ATTR, primary.color);
      mark.textContent = chunkText;
      frag.appendChild(mark);

      for (const hit of activeHits) {
        lastElementById.set(hit.item.id, mark);
      }
    }

    parent.replaceChild(frag, seg.node);
  }

  // áp dụng highlight cho các node KaTeX
  for (const [el, list] of katexCoveredBy.entries()) {
    const sorted = [...list].sort((a, b) => {
      if (activeId) {
        if (a.id === activeId) return 1;
        if (b.id === activeId) return -1;
      }
      if (Boolean(a.note) !== Boolean(b.note)) return a.note ? 1 : -1;
      return (Date.parse(a.created_at) || 0) - (Date.parse(b.created_at) || 0);
    });
    const primary = sorted[sorted.length - 1];
    el.classList.add('rn-katex-hl');
    el.setAttribute(MARK_ATTR, primary.id);
    el.setAttribute(IDS_ATTR, list.map((it) => it.id).join(','));
    el.setAttribute(COLOR_ATTR, primary.color);
  }

  // gắn số mũ (1), (2)... ngay sau mảnh cuối của mỗi mục có note
  const noted = resolved
    .filter((r) => r.item.note && r.item.note_number)
    .sort((a, b) => (a.item.note_number || 0) - (b.item.note_number || 0));

  const lastInsertedAfter = new Map();

  for (const r of noted) {
    const tail = lastElementById.get(r.item.id);
    if (!tail || !tail.parentNode) continue;

    const sup = document.createElement('sup');
    sup.className = 'rn-badge';
    if (r.item.id === activeId) sup.classList.add('rn-badge-active');
    sup.setAttribute(BADGE_ATTR, r.item.id);
    sup.setAttribute(COLOR_ATTR, r.item.color);
    sup.setAttribute('role', 'button');
    sup.setAttribute('tabindex', '0');
    sup.setAttribute('aria-label', `Xem ghi chú (${r.item.note_number})`);
    sup.textContent = `(${r.item.note_number})`;
    const anchor = lastInsertedAfter.get(tail) || tail;
    anchor.insertAdjacentElement('afterend', sup);
    lastInsertedAfter.set(tail, sup);
  }

  return unmatchedIds;
}

// cuộn mượt tới đoạn highlight/note trong bài và nháy sáng nhẹ để dễ nhìn thấy
export function scrollToHighlight(container, id) {
  if (!container || !id) return false;
  const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(id) : id.replace(/"/g, '\\"');
  const first =
    container.querySelector(`[${BADGE_ATTR}="${escaped}"]`) ||
    container.querySelector(`[${MARK_ATTR}="${escaped}"]`) ||
    Array.from(container.querySelectorAll(`[${IDS_ATTR}]`)).find((el) =>
      (el.getAttribute(IDS_ATTR) || '').split(',').includes(id),
    );
  if (!first) return false;

  first.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const targets = Array.from(container.querySelectorAll(`[${IDS_ATTR}]`)).filter((el) =>
    (el.getAttribute(IDS_ATTR) || '').split(',').includes(id),
  );
  const badge = container.querySelector(`[${BADGE_ATTR}="${escaped}"]`);
  const pulseEls = badge ? [...targets, badge] : targets;

  for (const el of pulseEls) {
    el.classList.remove('rn-pulse');
    // trigger reflow to restart animation cleanly
    void el.offsetWidth;
    el.classList.add('rn-pulse');
    window.setTimeout(() => el.classList.remove('rn-pulse'), 1600);
  }
  return true;
}
