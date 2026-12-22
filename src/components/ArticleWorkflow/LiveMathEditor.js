import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import clsx from 'clsx';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { findMathRanges } from '../../lib/latexRecommend';
import styles from './styles.module.css';

const KATEX_LIVE_OPTIONS = {
  throwOnError: false,
  trust: false,
  strict: 'ignore',
  output: 'html',
};

function renderMathHtml(tex, display) {
  try {
    return katex.renderToString(tex, { ...KATEX_LIVE_OPTIONS, displayMode: display });
  } catch {
    return null;
  }
}

// Công thức nào đóng kín và con trỏ KHÔNG nằm bên trong -> thu gọn thành KaTeX
function getCollapsedRanges(text, selStart, selEnd, focused, liveMath) {
  if (!liveMath) return [];
  const ranges = findMathRanges(text);
  if (!focused) return ranges;
  const lo = Math.min(selStart, selEnd);
  const hi = Math.max(selStart, selEnd);
  return ranges.filter((r) => {
    if (lo !== hi) {
      // Nếu vùng bôi đen chạm vào phần ruột công thức -> mở ra để sửa/chép
      return hi <= r.start || lo >= r.end;
    }
    // Con trỏ nằm hẳn bên trong (giữa 2 dấu $) -> giữ dạng chữ để gõ tiếp;
    // nằm ngay sau dấu $ đóng (lo === r.end) hoặc trước $ mở (lo === r.start) -> render KaTeX!
    return !(lo > r.start && lo < r.end);
  });
}

// Đọc chuỗi thuần từ cây DOM của contentEditable (giữ nguyên mọi $...$ / $$...$$ gốc)
function serializeDom(root) {
  let out = '';
  for (const node of root.childNodes) {
    if (node.nodeType === 3) {
      out += node.nodeValue || '';
    } else if (node.nodeType === 1) {
      if (node.dataset.sentinel === '1') continue;
      if (node.dataset.mathRaw !== undefined) {
        out += node.dataset.mathRaw;
      } else if (node.tagName === 'BR') {
        out += '\n';
      } else if (node.tagName === 'DIV' || node.tagName === 'P') {
        if (out && !out.endsWith('\n')) out += '\n';
        out += serializeDom(node);
      } else {
        out += serializeDom(node);
      }
    }
  }
  return out;
}

// Độ dài chuỗi gốc mà 1 DOM node đại diện
function nodeRawLength(node) {
  if (node.nodeType === 3) return (node.nodeValue || '').length;
  if (node.nodeType === 1) {
    if (node.dataset.sentinel === '1') return 0;
    if (node.dataset.mathRaw !== undefined) return node.dataset.mathRaw.length;
    if (node.tagName === 'BR') return 1;
    let total = 0;
    for (const child of node.childNodes) total += nodeRawLength(child);
    return total;
  }
  return 0;
}

// Quy đổi DOM Selection -> { start, end } tính theo chuỗi gốc
function getSelectionOffsets(root) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return { start: 0, end: 0 };
  const range = sel.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) {
    return { start: 0, end: 0 };
  }

  const resolvePoint = (targetNode, targetOffset) => {
    if (targetNode === root) {
      let acc = 0;
      for (let i = 0; i < targetOffset && i < root.childNodes.length; i += 1) {
        acc += nodeRawLength(root.childNodes[i]);
      }
      return acc;
    }

    let acc = 0;
    let found = null;
    const walk = (node) => {
      if (found !== null) return;
      if (node === targetNode) {
        if (node.nodeType === 3) {
          found = acc + targetOffset;
        } else if (node.dataset?.mathRaw !== undefined) {
          found = acc + (targetOffset > 0 ? node.dataset.mathRaw.length : 0);
        } else {
          let sub = acc;
          for (let i = 0; i < targetOffset && i < node.childNodes.length; i += 1) {
            sub += nodeRawLength(node.childNodes[i]);
          }
          found = sub;
        }
        return;
      }
      if (node.nodeType === 3) {
        acc += (node.nodeValue || '').length;
      } else if (node.nodeType === 1) {
        if (node.dataset?.sentinel === '1') return;
        if (node.dataset?.mathRaw !== undefined) {
          if (node.contains(targetNode)) {
            found = acc + node.dataset.mathRaw.length;
            return;
          }
          acc += node.dataset.mathRaw.length;
        } else if (node.tagName === 'BR') {
          acc += 1;
        } else {
          for (const child of node.childNodes) walk(child);
        }
      }
    };
    for (const child of root.childNodes) walk(child);
    return found !== null ? found : acc;
  };

  return {
    start: resolvePoint(range.startContainer, range.startOffset),
    end: resolvePoint(range.endContainer, range.endOffset),
  };
}

// Tìm DOM (node, offset) tương ứng vị trí rawPos trong chuỗi gốc
function findDomPoint(root, rawPos) {
  let acc = 0;
  for (let i = 0; i < root.childNodes.length; i += 1) {
    const child = root.childNodes[i];
    if (child.nodeType === 1 && child.dataset?.sentinel === '1') {
      return { node: root, offset: i };
    }
    const len = nodeRawLength(child);
    if (child.nodeType === 3) {
      if (rawPos <= acc + len) {
        return { node: child, offset: Math.max(0, rawPos - acc) };
      }
    } else if (child.nodeType === 1 && child.dataset?.mathRaw !== undefined) {
      if (rawPos <= acc) return { node: root, offset: i };
      if (rawPos <= acc + len) return { node: root, offset: i + 1 };
    } else if (rawPos <= acc + len) {
      return { node: root, offset: i + 1 };
    }
    acc += len;
  }
  return { node: root, offset: root.childNodes.length };
}

function setSelectionOffsets(root, start, end) {
  const sel = window.getSelection();
  if (!sel) return;
  const p1 = findDomPoint(root, Math.max(0, start));
  const p2 = findDomPoint(root, Math.max(0, end));
  const range = document.createRange();
  try {
    range.setStart(p1.node, p1.offset);
    range.setEnd(p2.node, p2.offset);
    sel.removeAllRanges();
    sel.addRange(range);
  } catch {
    // fallback an toàn
  }
}

/**
 * Khung soạn LaTeX kiểu Live Preview:
 * - Các công thức $...$ và $$...$$ đã đóng kín tự động render KaTeX ngay trong lúc viết.
 * - Bấm vào công thức (hoặc lùi con trỏ vào) để mở lại mã LaTeX sửa tiếp.
 * - Giá trị lưu trữ vẫn là chuỗi Markdown/LaTeX thuần 100%.
 */
const LiveMathEditor = forwardRef(function LiveMathEditor(
  {
    value,
    maxLength,
    liveMath = true,
    compact = false,
    singleLine = false,
    placeholder,
    className,
    onChangeText,
    onSelectionUpdate,
    onKeyDown,
    onFocus,
    onBlur,
    onScroll,
    onCompositionStart,
    onCompositionEnd,
    ...rest
  },
  ref,
) {
  const rootRef = useRef(null);
  const focusedRef = useRef(false);
  const composingRef = useRef(false);
  const selectionRef = useRef({ start: 0, end: 0 });
  const pendingSelRef = useRef(null);
  const lastRenderRef = useRef({ text: null, collapsedKey: null });

  const rebuildDom = useCallback(
    (text, selStart, selEnd, focused, restoreCaret) => {
      const root = rootRef.current;
      if (!root) return;

      const collapsed = getCollapsedRanges(text, selStart, selEnd, focused, liveMath);
      const collapsedKey = collapsed.map((r) => `${r.start}:${r.end}`).join(',');
      lastRenderRef.current = { text, collapsedKey };

      const frag = document.createDocumentFragment();
      let cursor = 0;

      for (const r of collapsed) {
        if (r.start > cursor) {
          frag.appendChild(document.createTextNode(text.slice(cursor, r.start)));
        }
        const chip = document.createElement('span');
        chip.contentEditable = 'false';
        chip.dataset.mathRaw = text.slice(r.start, r.end);
        chip.className = r.display ? styles.liveMathDisplay : styles.liveMathInline;
        chip.title = 'Nhấn để sửa công thức';
        const html = renderMathHtml(r.tex, r.display);
        if (html !== null) {
          chip.innerHTML = html;
        } else {
          chip.textContent = r.tex;
        }
        frag.appendChild(chip);
        cursor = r.end;
      }

      if (cursor < text.length) {
        frag.appendChild(document.createTextNode(text.slice(cursor)));
      }

      // Khi kết thúc bằng xuống dòng (hoặc ngay sau khối $$...$$ ở cuối bài), thêm <br> neo dòng trống
      if (text.endsWith('\n') || (collapsed.length && collapsed[collapsed.length - 1].end === text.length)) {
        const sentinel = document.createElement('br');
        sentinel.dataset.sentinel = '1';
        frag.appendChild(sentinel);
      }

      root.replaceChildren(frag);

      if (restoreCaret && focused) {
        setSelectionOffsets(root, selStart, selEnd);
      }
    },
    [liveMath],
  );

  // Đồng bộ khi value hoặc liveMath thay đổi từ bên ngoài (tải bài, chọn Recommend, chèn công cụ nhanh, bật/tắt Live Math)
  useEffect(() => {
    if (composingRef.current) return;
    const root = rootRef.current;
    if (!root) return;

    const sel = pendingSelRef.current || selectionRef.current;
    pendingSelRef.current = null;

    const currentCollapsed = getCollapsedRanges(value, sel.start, sel.end, focusedRef.current, liveMath);
    const nextKey = currentCollapsed.map((r) => `${r.start}:${r.end}`).join(',');

    if (value !== lastRenderRef.current.text || nextKey !== lastRenderRef.current.collapsedKey) {
      rebuildDom(value, sel.start, sel.end, focusedRef.current, focusedRef.current);
      selectionRef.current = sel;
    }
  }, [value, liveMath, rebuildDom]);

  useImperativeHandle(ref, () => ({
    focus() {
      rootRef.current?.focus();
    },
    getSelection() {
      return selectionRef.current;
    },
    // đọc lại vùng đang bôi đen ngay lúc gọi, phòng khi bôi đen bằng chuột kéo ra ngoài ô hoặc Ctrl+A
    syncSelection() {
      const root = rootRef.current;
      if (!root || composingRef.current) return selectionRef.current;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && root.contains(sel.anchorNode)) {
        selectionRef.current = getSelectionOffsets(root);
      }
      return selectionRef.current;
    },
    prepareSelection(start, end = start) {
      pendingSelRef.current = { start, end };
      selectionRef.current = { start, end };
      focusedRef.current = true;
    },
    setSelectionRange(start, end = start) {
      const clampedStart = Math.max(0, Math.min(start, value.length));
      const clampedEnd = Math.max(0, Math.min(end, value.length));
      selectionRef.current = { start: clampedStart, end: clampedEnd };
      pendingSelRef.current = { start: clampedStart, end: clampedEnd };
      focusedRef.current = true;
      const root = rootRef.current;
      if (root) {
        if (document.activeElement !== root) root.focus();
        rebuildDom(value, clampedStart, clampedEnd, true, true);
      }
    },
    getClientSize() {
      const root = rootRef.current;
      return root ? { width: root.clientWidth, height: root.clientHeight } : { width: 600, height: 420 };
    },
    getCaretCoords(rawPos) {
      const root = rootRef.current;
      if (!root) return { top: 28, left: 16, lineHeight: 22 };
      const boxRect = root.getBoundingClientRect();
      const pt = findDomPoint(root, rawPos);
      const range = document.createRange();
      let rect = null;
      try {
        range.setStart(pt.node, pt.offset);
        range.collapse(true);
        const rects = range.getClientRects();
        if (rects.length && rects[0].height > 0) rect = rects[0];
      } catch {
        // fallback bên dưới
      }

      if (!rect) {
        // Đo tạm bằng probe ẩn nếu con trỏ nằm đầu dòng trống
        const savedSel = getSelectionOffsets(root);
        const probe = document.createElement('span');
        probe.textContent = '\u200b';
        try {
          range.insertNode(probe);
          rect = probe.getBoundingClientRect();
        } catch {
          rect = null;
        } finally {
          probe.remove();
          if (focusedRef.current) setSelectionOffsets(root, savedSel.start, savedSel.end);
        }
      }

      if (!rect || rect.height === 0) {
        return { top: 24, left: 16, lineHeight: 22 };
      }

      return {
        top: rect.top - boxRect.top,
        left: rect.left - boxRect.left,
        lineHeight: rect.height || 22,
      };
    },
  }));

  const checkSelectionTransition = useCallback(
    (forceNotify = true) => {
      const root = rootRef.current;
      if (!root || composingRef.current) return;
      const sel = getSelectionOffsets(root);
      selectionRef.current = sel;

      const text = value;
      const nextCollapsed = getCollapsedRanges(text, sel.start, sel.end, focusedRef.current, liveMath);
      const nextKey = nextCollapsed.map((r) => `${r.start}:${r.end}`).join(',');
      if (nextKey !== lastRenderRef.current.collapsedKey) {
        rebuildDom(text, sel.start, sel.end, focusedRef.current, true);
      }
      if (forceNotify && onSelectionUpdate) {
        onSelectionUpdate(sel.start, sel.end);
      }
    },
    [value, liveMath, rebuildDom, onSelectionUpdate],
  );

  const commitTextEdit = (nextRaw, nextCaretStart, nextCaretEnd = nextCaretStart) => {
    const trimmed = typeof maxLength === 'number' ? nextRaw.slice(0, maxLength) : nextRaw;
    const cs = Math.min(nextCaretStart, trimmed.length);
    const ce = Math.min(nextCaretEnd, trimmed.length);
    selectionRef.current = { start: cs, end: ce };
    pendingSelRef.current = { start: cs, end: ce };
    rebuildDom(trimmed, cs, ce, true, true);
    onChangeText(trimmed, cs, ce);
  };

  const handleInput = () => {
    const root = rootRef.current;
    if (!root) return;
    if (composingRef.current) return;

    const raw = serializeDom(root);
    const clamped = typeof maxLength === 'number' ? raw.slice(0, maxLength) : raw;
    const sel = getSelectionOffsets(root);
    selectionRef.current = sel;

    const nextCollapsed = getCollapsedRanges(clamped, sel.start, sel.end, focusedRef.current, liveMath);
    const nextKey = nextCollapsed.map((r) => `${r.start}:${r.end}`).join(',');

    // Nếu độ dài vượt maxLength hoặc trạng thái đóng/mở công thức thay đổi -> dựng lại DOM
    if (clamped !== raw || nextKey !== lastRenderRef.current.collapsedKey) {
      rebuildDom(clamped, sel.start, sel.end, focusedRef.current, true);
    } else {
      lastRenderRef.current.text = clamped;
    }

    onChangeText(clamped, sel.start, sel.end);
  };

  const handleMouseDown = (event) => {
    // Bấm trúng công thức KaTeX đang thu gọn -> mở ra đúng đoạn đó để sửa
    const chip = event.target instanceof Element ? event.target.closest('[data-math-raw]') : null;
    if (!chip || !rootRef.current) return;
    event.preventDefault();

    let offset = 0;
    for (const child of rootRef.current.childNodes) {
      if (child === chip) break;
      offset += nodeRawLength(child);
    }
    const raw = chip.dataset.mathRaw || '';
    const isDisplay = raw.startsWith('$$') && raw.endsWith('$$');
    const delim = isDisplay ? 2 : 1;
    let insideEnd = offset + Math.max(delim, raw.length - delim);
    if (isDisplay && raw[raw.length - delim - 1] === '\n') {
      insideEnd -= 1;
    }

    focusedRef.current = true;
    rootRef.current.focus();
    selectionRef.current = { start: insideEnd, end: insideEnd };
    rebuildDom(value, insideEnd, insideEnd, true, true);
    if (onFocus) onFocus();
    if (onSelectionUpdate) onSelectionUpdate(insideEnd, insideEnd);
  };

  const handleKeyDownInternal = (event) => {
    if (onKeyDown) onKeyDown(event);
    if (event.defaultPrevented) return;

    const root = rootRef.current;
    if (!root) return;
    const sel = getSelectionOffsets(root);

    // Enter -> chèn thẳng \n (ở singleLine thì bỏ qua xuống dòng)
    if (event.key === 'Enter') {
      event.preventDefault();
      if (singleLine || event.shiftKey) return;
      const next = value.slice(0, sel.start) + '\n' + value.slice(sel.end);
      commitTextEdit(next, sel.start + 1);
      return;
    }

    // Backspace ngay sau công thức đã thu gọn -> mở công thức ra để sửa thay vì xoá mất cả khối
    if (event.key === 'Backspace' && sel.start === sel.end && liveMath) {
      const ranges = getCollapsedRanges(value, sel.start, sel.end, true, liveMath);
      const hit = ranges.find((r) => r.end === sel.start);
      if (hit) {
        event.preventDefault();
        const delim = hit.display ? 2 : 1;
        let insideEnd = hit.end - delim;
        if (hit.display && value[insideEnd - 1] === '\n') insideEnd -= 1;
        selectionRef.current = { start: insideEnd, end: insideEnd };
        rebuildDom(value, insideEnd, insideEnd, true, true);
        if (onSelectionUpdate) onSelectionUpdate(insideEnd, insideEnd);
        return;
      }
    }

    // Delete ngay trước công thức đã thu gọn -> mở công thức ra
    if (event.key === 'Delete' && sel.start === sel.end && liveMath) {
      const ranges = getCollapsedRanges(value, sel.start, sel.end, true, liveMath);
      const hit = ranges.find((r) => r.start === sel.start);
      if (hit) {
        event.preventDefault();
        const insideStart = hit.innerStart;
        selectionRef.current = { start: insideStart, end: insideStart };
        rebuildDom(value, insideStart, insideStart, true, true);
        if (onSelectionUpdate) onSelectionUpdate(insideStart, insideStart);
      }
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const root = rootRef.current;
    if (!root) return;
    let pasted = (event.clipboardData?.getData('text/plain') || '').replace(/\r\n?/g, '\n');
    if (singleLine) pasted = pasted.replace(/\n+/g, ' ');
    if (!pasted) return;
    const sel = getSelectionOffsets(root);
    const next = value.slice(0, sel.start) + pasted + value.slice(sel.end);
    commitTextEdit(next, sel.start + pasted.length);
  };

  return (
    <div
      ref={rootRef}
      role="textbox"
      aria-multiline={!singleLine}
      aria-label="Nội dung"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-empty={value.length === 0 ? 'true' : 'false'}
      data-placeholder={placeholder}
      className={clsx(className, styles.liveEditor, compact && styles.liveEditorCompact, singleLine && styles.liveEditorSingleLine)}
      {...rest}
      onInput={handleInput}
      onMouseDown={handleMouseDown}
      onClick={() => checkSelectionTransition(true)}
      onKeyUp={(e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
          checkSelectionTransition(true);
        }
      }}
      onKeyDown={handleKeyDownInternal}
      onPaste={handlePaste}
      onFocus={() => {
        focusedRef.current = true;
        checkSelectionTransition(true);
        if (onFocus) onFocus();
      }}
      onBlur={() => {
        focusedRef.current = false;
        const collapsed = getCollapsedRanges(value, 0, 0, false, liveMath);
        const nextKey = collapsed.map((r) => `${r.start}:${r.end}`).join(',');
        if (nextKey !== lastRenderRef.current.collapsedKey) {
          rebuildDom(value, 0, 0, false, false);
        }
        if (onBlur) onBlur();
      }}
      onScroll={onScroll}
      onCompositionStart={() => {
        composingRef.current = true;
        if (onCompositionStart) onCompositionStart();
      }}
      onCompositionEnd={() => {
        composingRef.current = false;
        handleInput();
        if (onCompositionEnd) onCompositionEnd(selectionRef.current.start);
      }}
    />
  );
});

export default LiveMathEditor;
