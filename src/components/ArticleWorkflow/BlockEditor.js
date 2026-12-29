import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import 'katex/dist/katex.min.css';
import {
  BLOCK_TYPES,
  CODE_LANGS,
  NOTEABLE,
  blockLabel,
  blocksToText,
  cleanMath,
  labelFromTitle,
  makeBlock,
  nextNoteId,
  noteLayout,
  textToBlocks,
} from '../../lib/articleBlocks';
import { texHtml } from '../../lib/texRender';
import { publicImageUrl } from '../../lib/articleImageUpload';
import { analyzeLatexContext, getTextareaCaretCoords } from '../../lib/latexRecommend';
import { LatexRecommendPopup, LatexToolbox } from './LatexAssist';
import LiveMathEditor from './LiveMathEditor';
import styles from './styles.module.css';

const KATEX_BLOCK_OPTIONS = {
  throwOnError: false,
  trust: false,
  strict: 'ignore',
  output: 'html',
  displayMode: true,
};

function MathBlockPreview({ tex, onOpen }) {
  const html = useMemo(() => texHtml(cleanMath(tex), KATEX_BLOCK_OPTIONS), [tex]);
  return (
    <div
      role="button"
      tabIndex={0}
      className={styles.liveMathDisplay}
      title="Nhấn để sửa công thức"
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}>
      {html !== null ? (
        <span dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <span className={styles.mathBroken}>
          <strong>Công thức này gõ chưa đúng, bấm vào để sửa</strong>
          <code>{tex}</code>
        </span>
      )}
    </div>
  );
}

function readNodeSelection(node, fallbackPos) {
  if (!node) return { start: fallbackPos, end: fallbackPos };
  if (typeof node.syncSelection === 'function') return node.syncSelection();
  if (typeof node.getSelection === 'function') return node.getSelection();
  if (typeof node.selectionStart === 'number') {
    return { start: node.selectionStart, end: node.selectionEnd ?? node.selectionStart };
  }
  return { start: fallbackPos, end: fallbackPos };
}

// ô chữ tự cao theo nội dung
function AutoText({ value, onChange, inputRef, className, ...rest }) {
  const local = useRef(null);
  const el = inputRef || local;
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.max(node.scrollHeight, 44)}px`;
  }, [value, el]);
  return <textarea ref={el} className={className} value={value} onChange={onChange} rows={2} {...rest} />;
}

// nút đậm, nghiêng, công thức, link chỉ hiện khi đang bôi đen chữ trong khối
// ô @ tham chiếu thì hiện khi bài có nhãn để tham chiếu
function InlineToolbar({ onWrap, onInsert, labels, showFormat, mod }) {
  if (!showFormat && labels.length === 0) return null;
  return (
    <div className={styles.blockTools}>
      {showFormat && (
        <>
          <button
            type="button"
            title={`In đậm (${mod}+B)`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onWrap('**', '**', 'chữ đậm')}>
            <strong>B</strong>
          </button>
          <button
            type="button"
            title={`In nghiêng (${mod}+I)`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onWrap('*', '*', 'chữ nghiêng')}>
            <em>I</em>
          </button>
          <button type="button" title="Công thức trong dòng" onMouseDown={(e) => e.preventDefault()} onClick={() => onWrap('$', '$', 'x^2')}>
            ∑
          </button>
          <button
            type="button"
            title="Chèn link"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onWrap('[', '](https://)', 'chữ hiện ra')}>
            Link
          </button>
        </>
      )}
      {labels.length > 0 && (
        <select
          title="Tham chiếu tới định lý / định nghĩa trong bài"
          value=""
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => e.target.value && onInsert(`@${e.target.value}`)}>
          <option value="">@ Tham chiếu…</option>
          {labels.map((item) => (
            <option key={item.label} value={item.label}>
              {item.text}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

// editor dạng khối: bấm "+" để thêm khối, kéo ⋮⋮ (hoặc ↑↓) đổi thứ tự, "+ ghi chú lề" gắn chú thích bên phải
// value / onChange: chữ thuần (y như chế độ Chữ), ref.insert(snippet): chèn khối sau khối đang chọn (vd ảnh vừa up)
const BlockEditor = forwardRef(function BlockEditor(
  {
    value,
    onChange,
    imageFolder,
    recommendEnabled = true,
    onToggleRecommend,
    liveMathEnabled = true,
    onToggleLiveMath,
  },
  ref,
) {
  const [doc, setDoc] = useState(() => {
    const parsed = textToBlocks(value);
    return { blocks: parsed.blocks.length ? parsed.blocks : [makeBlock({ type: 'p' })], notes: parsed.notes };
  });
  const [selected, setSelected] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const lastEmitted = useRef(value);
  const textRefs = useRef({});
  const titleRefs = useRef({});
  const carets = useRef({});
  const titleCarets = useRef({});
  const focusNext = useRef(null);
  const [selBlockId, setSelBlockId] = useState(null);
  const [mod, setMod] = useState('Ctrl');

  // máy Mac thì phím tắt là ⌘ thay vì Ctrl
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(window.navigator.platform || '')) setMod('⌘');
  }, []);

  // theo dõi chữ đang bôi đen nằm trong khối nào để hiện nút định dạng của khối đó
  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setSelBlockId(null);
        return;
      }
      const anchor = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
      const host = anchor?.closest?.('[data-block-input]');
      setSelBlockId(host ? host.getAttribute('data-block-input') : null);
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, []);

  // Recommend & Live Math theo khối và ô đang gõ (text hoặc title của env/h2/h3)
  const [activeBlockId, setActiveBlockId] = useState(null);
  const [activeField, setActiveField] = useState('text'); // 'text' | 'title'
  const [activeCaret, setActiveCaret] = useState(0);
  const [dismissedKey, setDismissedKey] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [popupLayout, setPopupLayout] = useState({
    coords: { top: 28, left: 16, lineHeight: 22 },
    editorSize: { width: 520, height: 120 },
  });
  const composingRef = useRef(false);

  // chữ bị đổi từ ngoài (chuyển từ chế độ Chữ, chèn ảnh...): dựng lại khối
  useEffect(() => {
    if (value === lastEmitted.current) return;
    lastEmitted.current = value;
    const parsed = textToBlocks(value);
    setDoc({ blocks: parsed.blocks.length ? parsed.blocks : [makeBlock({ type: 'p' })], notes: parsed.notes });
  }, [value]);

  // focus vào khối / ghi chú vừa tạo
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    const node = document.querySelector(target);
    if (node) node.focus();
  });

  const commit = useCallback(
    (blocks, notes) => {
      setDoc({ blocks, notes });
      const text = blocksToText(blocks, notes);
      lastEmitted.current = text;
      onChange(text);
    },
    [onChange],
  );

  const { blocks, notes } = doc;
  const layout = useMemo(() => noteLayout(blocks, notes), [blocks, notes]);
  const labels = useMemo(
    () =>
      blocks
        .filter((b) => b.type === 'env' && b.kind !== 'proof' && b.label)
        .map((b) => ({ label: b.label, text: `${blockLabel(b)}${b.title ? `: ${b.title}` : ''} (@${b.label})` })),
    [blocks],
  );

  const update = useCallback(
    (id, patch) => commit(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)), notes),
    [blocks, notes, commit],
  );

  const activeBlock = useMemo(() => blocks.find((b) => b.id === activeBlockId) || null, [blocks, activeBlockId]);
  const activeIsMathTarget = Boolean(
    activeBlock &&
      (activeField === 'title'
        ? activeBlock.type === 'env' && activeBlock.kind !== 'proof'
        : activeBlock.type === 'p' ||
          activeBlock.type === 'env' ||
          activeBlock.type === 'math' ||
          activeBlock.type === 'h2' ||
          activeBlock.type === 'h3'),
  );
  const activeTextValue = activeBlock ? (activeField === 'title' ? activeBlock.title : activeBlock.text) : '';

  const activeAnalysis = useMemo(() => {
    if (!activeIsMathTarget) return { contextMode: 'text', targetLabel: '', anchorPos: 0, items: [] };
    if (activeField === 'title' || activeBlock.type === 'h2' || activeBlock.type === 'h3') {
      return analyzeLatexContext(activeTextValue, activeCaret, { allowBlockEnv: false, singleLine: true });
    }
    if (activeBlock.type === 'math') {
      return analyzeLatexContext(activeTextValue, activeCaret, { forceMathMode: 'display' });
    }
    return analyzeLatexContext(activeTextValue, activeCaret, { allowBlockEnv: false });
  }, [activeIsMathTarget, activeBlock, activeField, activeTextValue, activeCaret]);

  const analysisKey =
    activeBlock && activeAnalysis.items.length
      ? `${activeBlock.id}:${activeField}:${activeAnalysis.anchorPos}:${activeAnalysis.targetLabel}:${activeAnalysis.items[0].id}`
      : '';
  const popupVisible = Boolean(
    recommendEnabled &&
      activeIsMathTarget &&
      !composingRef.current &&
      activeAnalysis.items.length > 0 &&
      dismissedKey !== analysisKey,
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [analysisKey]);

  const refreshPopupPosition = useCallback(() => {
    if (!popupVisible || !activeBlock) return;
    const node = (activeField === 'title' ? titleRefs : textRefs).current[activeBlock.id];
    if (!node) return;
    if (typeof node.getCaretCoords === 'function') {
      const coords = node.getCaretCoords(activeAnalysis.anchorPos);
      const editorSize = node.getClientSize ? node.getClientSize() : { width: 520, height: 120 };
      setPopupLayout({ coords, editorSize });
    } else {
      const coords = getTextareaCaretCoords(node, activeAnalysis.anchorPos);
      setPopupLayout({
        coords,
        editorSize: { width: node.clientWidth || 520, height: node.clientHeight || 120 },
      });
    }
  }, [popupVisible, activeBlock, activeField, activeAnalysis.anchorPos]);

  useEffect(() => {
    refreshPopupPosition();
  }, [refreshPopupPosition, activeTextValue, activeCaret]);

  const insertAfter = (afterId, newBlocks) => {
    const index = blocks.findIndex((b) => b.id === afterId);
    const at = index < 0 ? blocks.length : index + 1;
    const next = [...blocks.slice(0, at), ...newBlocks, ...blocks.slice(at)];
    commit(next, notes);
    setSelected(newBlocks[newBlocks.length - 1].id);
    focusNext.current = `[data-block-input="${newBlocks[0].id}"]`;
  };

  // chỉ lấy loại khối từ nút, kg lấy chữ trên nút (tránh nhầm sang nhãn @)
  const addBlock = (spec) => insertAfter(selected, [makeBlock({ type: spec.type, kind: spec.kind, lang: spec.lang })]);

  useImperativeHandle(ref, () => ({
    insert(snippet) {
      const parsed = textToBlocks(snippet);
      if (parsed.blocks.length) insertAfter(selected, parsed.blocks);
    },
  }));

  const move = (id, delta) => {
    const i = blocks.findIndex((b) => b.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next, notes);
  };

  const remove = (block) => {
    const filled = block.text.trim() || block.title.trim() || block.name;
    if (filled && !window.confirm(`Xoá khối “${blockLabel(block)}” này?`)) return;
    const next = blocks.filter((b) => b.id !== block.id);
    commit(next.length ? next : [makeBlock({ type: 'p' })], notes);
  };

  const drop = (targetId) => {
    if (!dragId || dragId === targetId) return;
    const from = blocks.findIndex((b) => b.id === dragId);
    const moving = blocks[from];
    const rest = blocks.filter((b) => b.id !== dragId);
    const to = rest.findIndex((b) => b.id === targetId);
    rest.splice(to, 0, moving);
    commit(rest, notes);
  };

  const updateTitle = (block, title) => {
    const auto = !block.label || block.label === labelFromTitle(block.title);
    update(block.id, { title, ...(auto ? { label: labelFromTitle(title) } : {}) });
  };

  // chèn / bọc chữ tại con trỏ của 1 khối (hỗ trợ cả LiveMathEditor và textarea, cho cả text và title)
  const editAtCaret = (block, build, field = 'text') => {
    const refMap = field === 'title' ? titleRefs : textRefs;
    const caretMap = field === 'title' ? titleCarets : carets;
    const currentValue = field === 'title' ? block.title : block.text;
    const node = refMap.current[block.id];
    const { start, end } = readNodeSelection(node, caretMap.current[block.id] ?? currentValue.length);
    const { text, caret } = build(currentValue, start, end);
    const finalVal = field === 'title' ? text.slice(0, 120) : text;
    const finalCaret = Math.min(caret, finalVal.length);
    node?.prepareSelection?.(finalCaret, finalCaret);
    if (field === 'title') updateTitle(block, finalVal);
    else update(block.id, { text: finalVal });
    caretMap.current[block.id] = finalCaret;
    setActiveBlockId(block.id);
    setActiveField(field);
    setActiveCaret(finalCaret);
    window.requestAnimationFrame(() => {
      const el = refMap.current[block.id];
      if (el?.setSelectionRange) {
        if (el.focus) el.focus();
        el.setSelectionRange(finalCaret, finalCaret);
      }
    });
  };

  const wrap = (block) => (before, after, placeholder) =>
    editAtCaret(block, (text, start, end) => {
      const selectedText = text.slice(start, end);
      const inner = selectedText || placeholder;
      const caret =
        selectedText && before === '$' ? start + before.length + inner.length + after.length : start + before.length + inner.length;
      return {
        text: text.slice(0, start) + before + inner + after + text.slice(end),
        caret,
      };
    });

  const insertText = (block) => (snippet) =>
    editAtCaret(block, (text, start, end) => ({
      text: text.slice(0, start) + snippet + text.slice(end),
      caret: start + snippet.length,
    }));

  const applyRecommendation = (block, item, field = 'text') => {
    if (!block || !item) return;
    const isTitle = field === 'title';
    const refMap = isTitle ? titleRefs : textRefs;
    const caretMap = isTitle ? titleCarets : carets;
    const currentValue = isTitle ? block.title : block.text;
    let next = currentValue.slice(0, item.rangeStart) + item.replacement + currentValue.slice(item.rangeEnd);
    if (isTitle) next = next.slice(0, 120);
    let nextCaret = Math.min(item.caretPos, next.length);

    if (item.collapseOnApply && block.type !== 'math') {
      const tail = next.slice(nextCaret);
      if (tail.startsWith('$') && !tail.startsWith('$$')) {
        nextCaret += 1;
      } else {
        const displayClose = /^[ \t]*\n?\$\$/.exec(tail);
        if (displayClose) nextCaret += displayClose[0].length;
      }
    }

    const node = refMap.current[block.id];
    node?.prepareSelection?.(nextCaret, nextCaret);
    if (isTitle) updateTitle(block, next);
    else update(block.id, { text: next });
    caretMap.current[block.id] = nextCaret;
    setDismissedKey('');
    setActiveBlockId(block.id);
    setActiveField(field);
    setActiveCaret(nextCaret);
    window.requestAnimationFrame(() => {
      const el = refMap.current[block.id];
      if (el?.setSelectionRange) {
        if (el.focus) el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const handleQuickTool = (tool) => {
    const isEditableBlock = (b) => b.type === 'p' || b.type === 'env' || b.type === 'math' || b.type === 'h2' || b.type === 'h3';
    const fallback = blocks.find((b) => b.type === 'p' || b.type === 'env' || b.type === 'math');
    const target =
      (activeBlockId && blocks.find((b) => b.id === activeBlockId && isEditableBlock(b))) ||
      (selected && blocks.find((b) => b.id === selected && isEditableBlock(b))) ||
      fallback;
    if (!target) return;

    const field =
      activeBlockId === target.id && activeField === 'title' && target.type === 'env' && target.kind !== 'proof'
        ? 'title'
        : 'text';
    const isSingleLine = field === 'title' || target.type === 'h2' || target.type === 'h3';

    editAtCaret(
      target,
      (text, start, end) => {
        if (tool.wrap) {
          const [rawBefore, rawAfter] = tool.wrap;
          const before = isSingleLine ? rawBefore.replace(/\n+/g, '') : rawBefore;
          const after = isSingleLine ? rawAfter.replace(/\n+/g, '') : rawAfter;
          const selectedText = text.slice(start, end);
          const inserted = `${before}${selectedText}${after}`;
          return {
            text: text.slice(0, start) + inserted + text.slice(end),
            caret: selectedText ? start + inserted.length : start + before.length,
          };
        }
        const inserted = (tool.insert || '').replace(isSingleLine ? /\n+/g : /(?!)/, ' ');
        return {
          text: text.slice(0, start) + inserted + text.slice(end),
          caret: start + inserted.length - (tool.caretBack || 0),
        };
      },
      field,
    );
  };

  const addParagraphBelow = (block) => insertAfter(block.id, [makeBlock({ type: 'p' })]);

  const handleBlockKeyDown = (block, event, field = 'text') => {
    const withMod = event.ctrlKey || event.metaKey;
    if (withMod && event.key === 'Enter') {
      event.preventDefault();
      addParagraphBelow(block);
      return;
    }
    const isText = block.type === 'p' || block.type === 'env';
    if (withMod && isText && field === 'text' && !event.shiftKey && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'b' || key === 'i') {
        event.preventDefault();
        if (key === 'b') wrap(block)('**', '**', 'chữ đậm');
        else wrap(block)('*', '*', 'chữ nghiêng');
        return;
      }
    }
    if (!popupVisible || activeBlockId !== block.id || activeField !== field) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setDismissedKey(analysisKey);
    } else if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      applyRecommendation(block, activeAnalysis.items[activeIndex] || activeAnalysis.items[0], field);
    }
  };

  const openMathBlock = (block) => {
    setSelected(block.id);
    setActiveBlockId(block.id);
    setActiveField('text');
    const end = block.text.length;
    carets.current[block.id] = end;
    setActiveCaret(end);
    window.requestAnimationFrame(() => {
      const node = textRefs.current[block.id];
      if (node) {
        node.focus();
        node.setSelectionRange(end, end);
      }
    });
  };

  const addNote = (block) => {
    const id = nextNoteId(notes, blocks);
    const node = textRefs.current[block.id];
    const at = readNodeSelection(node, carets.current[block.id] ?? block.text.length).start;
    const text = `${block.text.slice(0, at)}[^${id}]${block.text.slice(at)}`;
    commit(
      blocks.map((b) => (b.id === block.id ? { ...b, text } : b)),
      { ...notes, [id]: '' },
    );
    focusNext.current = `[data-note-input="${id}"]`;
  };

  return (
    <div className={styles.latexWorkspace}>
      <LatexToolbox
        recommendEnabled={recommendEnabled}
        onToggleRecommend={onToggleRecommend}
        liveMathEnabled={liveMathEnabled}
        onToggleLiveMath={onToggleLiveMath}
        contextMode={activeAnalysis.contextMode}
        onQuickTool={handleQuickTool}
        showBlockEnvTool={false}
      />
      <div className={styles.blockEditor}>
        <div className={styles.blockPalette} role="toolbar" aria-label="Thêm khối">
          <span className={styles.blockPaletteLabel}>+ Thêm:</span>
          {BLOCK_TYPES.map((t) => (
            <button
              key={t.name}
              type="button"
              title={t.type === 'p' ? `Phím tắt ${mod}+Enter, thêm ngay dưới khối đang gõ` : undefined}
              onClick={() => addBlock(t)}>
              {t.name}
            </button>
          ))}
        </div>
        <p className={styles.blockHint}>
          Khối mới nằm ngay sau khối đang chọn. Đang gõ thì bấm <kbd>{mod}</kbd>+<kbd>Enter</kbd> để thêm đoạn văn ngay
          bên dưới. Bôi đen chữ để in đậm, in nghiêng, chèn công thức hay link. Kéo <span aria-hidden="true">⋮⋮</span>{' '}
          hoặc bấm ↑↓ để đổi thứ tự. Ảnh thì dùng nút <strong>Tải ảnh lên</strong> bên dưới.
        </p>

        {blocks.map((block) => {
          const isText = block.type === 'p' || block.type === 'env';
          const isMono = block.type === 'code' || block.type === 'math';
          const blockNotes = layout[block.id] || [];
          const showMathPreview = block.type === 'math' && liveMathEnabled && block.text.trim() && activeBlockId !== block.id;
          return (
            <div key={block.id} className={styles.blockRow}>
              <div
                className={clsx(
                  styles.blockCard,
                  selected === block.id && styles.blockCardSelected,
                  overId === block.id && dragId && dragId !== block.id && styles.blockCardOver,
                  block.type === 'env' && styles[`blockEnv_${block.kind}`],
                )}
                draggable={dragId === block.id}
                onFocus={() => setSelected(block.id)}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', block.id);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
                onDragOver={(e) => {
                  if (!dragId) return;
                  e.preventDefault();
                  if (overId !== block.id) setOverId(block.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  drop(block.id);
                  setDragId(null);
                  setOverId(null);
                }}>
                <div className={styles.blockHead}>
                  <span
                    className={styles.blockGrip}
                    title="Kéo để đổi thứ tự"
                    onMouseDown={() => setDragId(block.id)}
                    onMouseUp={() => setDragId(null)}
                    aria-hidden="true">
                    ⋮⋮
                  </span>
                  <span className={styles.blockTag}>{blockLabel(block)}</span>
                  {block.type === 'code' && (
                    <select
                      className={styles.blockLang}
                      value={block.lang || 'text'}
                      onChange={(e) => update(block.id, { lang: e.target.value })}
                      aria-label="Ngôn ngữ">
                      {CODE_LANGS.map(([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                  <span className={styles.spacer} />
                  {isText && (
                    <InlineToolbar
                      onWrap={wrap(block)}
                      onInsert={insertText(block)}
                      labels={labels.filter((l) => l.label !== block.label)}
                      showFormat={selBlockId === block.id}
                      mod={mod}
                    />
                  )}
                  <button type="button" className={styles.blockIcon} onClick={() => move(block.id, -1)} aria-label="Đưa lên">
                    ↑
                  </button>
                  <button type="button" className={styles.blockIcon} onClick={() => move(block.id, 1)} aria-label="Đưa xuống">
                    ↓
                  </button>
                  <button type="button" className={styles.blockIcon} onClick={() => remove(block)} aria-label="Xoá khối">
                    ×
                  </button>
                </div>

                {block.type === 'env' && block.kind !== 'proof' && (
                  <div className={styles.blockMeta}>
                    <div className={styles.latexEditorBox}>
                      <LiveMathEditor
                        ref={(node) => {
                          if (node) titleRefs.current[block.id] = node;
                          else delete titleRefs.current[block.id];
                        }}
                        singleLine
                        liveMath={liveMathEnabled}
                        maxLength={120}
                        className={styles.input}
                        value={block.title}
                        placeholder="Tên (không bắt buộc), vd: Fermat nhỏ hoặc $x^3 + x^2$"
                        onChangeText={(nextTitle, caret) => {
                          titleCarets.current[block.id] = caret;
                          setActiveBlockId(block.id);
                          setActiveField('title');
                          setActiveCaret(caret);
                          updateTitle(block, nextTitle);
                        }}
                        onSelectionUpdate={(caret) => {
                          titleCarets.current[block.id] = caret;
                          setActiveBlockId(block.id);
                          setActiveField('title');
                          setActiveCaret(caret);
                        }}
                        onKeyDown={(e) => handleBlockKeyDown(block, e, 'title')}
                        onFocus={() => {
                          setActiveBlockId(block.id);
                          setActiveField('title');
                          setActiveCaret(titleCarets.current[block.id] ?? block.title.length);
                        }}
                        onBlur={() =>
                          setActiveBlockId((cur) => (cur === block.id && activeField === 'title' ? null : cur))
                        }
                        onCompositionStart={() => {
                          composingRef.current = true;
                        }}
                        onCompositionEnd={(caret) => {
                          composingRef.current = false;
                          titleCarets.current[block.id] = caret;
                          setActiveCaret(caret);
                        }}
                      />
                      {popupVisible && activeBlockId === block.id && activeField === 'title' && (
                        <LatexRecommendPopup
                          analysis={activeAnalysis}
                          coords={popupLayout.coords}
                          editorSize={popupLayout.editorSize}
                          activeIndex={activeIndex}
                          onSelect={(item) => applyRecommendation(block, item, 'title')}
                          onDismiss={() => setDismissedKey(analysisKey)}
                        />
                      )}
                    </div>
                    <input
                      className={styles.input}
                      type="text"
                      value={block.label}
                      maxLength={40}
                      placeholder="Nhãn để @ tham chiếu"
                      title="Gõ @nhãn ở chỗ khác trong bài để dẫn tới khối này"
                      onChange={(e) => update(block.id, { label: e.target.value.replace(/[^A-Za-z0-9_-]/g, '') })}
                    />
                  </div>
                )}

                {(block.type === 'h2' || block.type === 'h3') && (
                  <div className={styles.latexEditorBox}>
                    <LiveMathEditor
                      data-block-input={block.id}
                      ref={(node) => {
                        if (node) textRefs.current[block.id] = node;
                        else delete textRefs.current[block.id];
                      }}
                      singleLine
                      liveMath={liveMathEnabled}
                      className={clsx(styles.input, block.type === 'h2' ? styles.blockH2 : styles.blockH3)}
                      value={block.text}
                      placeholder={block.type === 'h2' ? 'Tên mục, vd: 1. Bài toán' : 'Tên mục con'}
                      onChangeText={(nextText, caret) => {
                        carets.current[block.id] = caret;
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(caret);
                        update(block.id, { text: nextText });
                      }}
                      onSelectionUpdate={(caret) => {
                        carets.current[block.id] = caret;
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(caret);
                      }}
                      onKeyDown={(e) => handleBlockKeyDown(block, e, 'text')}
                      onFocus={() => {
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(carets.current[block.id] ?? block.text.length);
                      }}
                      onBlur={() =>
                        setActiveBlockId((cur) => (cur === block.id && activeField === 'text' ? null : cur))
                      }
                      onCompositionStart={() => {
                        composingRef.current = true;
                      }}
                      onCompositionEnd={(caret) => {
                        composingRef.current = false;
                        carets.current[block.id] = caret;
                        setActiveCaret(caret);
                      }}
                    />
                    {popupVisible && activeBlockId === block.id && activeField === 'text' && (
                      <LatexRecommendPopup
                        analysis={activeAnalysis}
                        coords={popupLayout.coords}
                        editorSize={popupLayout.editorSize}
                        activeIndex={activeIndex}
                        onSelect={(item) => applyRecommendation(block, item, 'text')}
                        onDismiss={() => setDismissedKey(analysisKey)}
                      />
                    )}
                  </div>
                )}

                {block.type === 'image' && (
                  <div className={styles.blockImage}>
                    {imageFolder && <img src={publicImageUrl(imageFolder, block.name)} alt="" loading="lazy" />}
                    <input
                      data-block-input={block.id}
                      className={styles.input}
                      type="text"
                      value={block.caption}
                      maxLength={200}
                      placeholder="Chú thích ảnh (ghi nguồn nếu không phải ảnh của bạn)"
                      onChange={(e) => update(block.id, { caption: e.target.value })}
                    />
                  </div>
                )}

                {isText && (
                  <div className={styles.latexEditorBox}>
                    <LiveMathEditor
                      data-block-input={block.id}
                      ref={(node) => {
                        if (node) textRefs.current[block.id] = node;
                        else delete textRefs.current[block.id];
                      }}
                      compact
                      liveMath={liveMathEnabled}
                      className={clsx(styles.input, styles.blockText)}
                      value={block.text}
                      placeholder={
                        block.kind === 'proof'
                          ? 'Chứng minh… (dấu ∎ tự thêm ở cuối)'
                          : 'Gõ nội dung. Công thức đặt trong $...$, gạch đầu dòng bắt đầu bằng "- "'
                      }
                      onChangeText={(nextText, caret) => {
                        carets.current[block.id] = caret;
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(caret);
                        update(block.id, { text: nextText });
                      }}
                      onSelectionUpdate={(caret) => {
                        carets.current[block.id] = caret;
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(caret);
                      }}
                      onKeyDown={(e) => handleBlockKeyDown(block, e, 'text')}
                      onFocus={() => {
                        setActiveBlockId(block.id);
                        setActiveField('text');
                        setActiveCaret(carets.current[block.id] ?? block.text.length);
                      }}
                      onBlur={() =>
                        setActiveBlockId((cur) => (cur === block.id && activeField === 'text' ? null : cur))
                      }
                      onCompositionStart={() => {
                        composingRef.current = true;
                      }}
                      onCompositionEnd={(caret) => {
                        composingRef.current = false;
                        carets.current[block.id] = caret;
                        setActiveCaret(caret);
                      }}
                    />
                    {popupVisible && activeBlockId === block.id && activeField === 'text' && (
                      <LatexRecommendPopup
                        analysis={activeAnalysis}
                        coords={popupLayout.coords}
                        editorSize={popupLayout.editorSize}
                        activeIndex={activeIndex}
                        onSelect={(item) => applyRecommendation(block, item, 'text')}
                        onDismiss={() => setDismissedKey(analysisKey)}
                      />
                    )}
                  </div>
                )}

                {isMono && (
                  <div className={styles.latexEditorBox}>
                    {showMathPreview ? (
                      <MathBlockPreview tex={block.text} onOpen={() => openMathBlock(block)} />
                    ) : (
                      <AutoText
                        data-block-input={block.id}
                        inputRef={{
                          get current() {
                            return textRefs.current[block.id] || null;
                          },
                          set current(node) {
                            textRefs.current[block.id] = node;
                          },
                        }}
                        className={clsx(styles.input, styles.blockText, styles.blockMono)}
                        value={block.text}
                        spellCheck={false}
                        placeholder={block.type === 'math' ? '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}' : 'code…'}
                        onChange={(e) => {
                          const pos = e.target.selectionStart;
                          carets.current[block.id] = pos;
                          if (block.type === 'math') {
                            setActiveBlockId(block.id);
                            setActiveCaret(pos);
                          }
                          update(block.id, { text: e.target.value });
                        }}
                        onSelect={(e) => {
                          const pos = e.target.selectionStart;
                          carets.current[block.id] = pos;
                          if (block.type === 'math') setActiveCaret(pos);
                        }}
                        onKeyDown={(e) => handleBlockKeyDown(block, e)}
                        onFocus={(e) => {
                          if (block.type === 'math') {
                            setActiveBlockId(block.id);
                            setActiveCaret(e.target.selectionStart ?? block.text.length);
                          }
                        }}
                        onBlur={() => {
                          if (block.type === 'math') {
                            setActiveBlockId((cur) => (cur === block.id ? null : cur));
                          }
                        }}
                      />
                    )}
                    {block.type === 'math' && popupVisible && activeBlockId === block.id && (
                      <LatexRecommendPopup
                        analysis={activeAnalysis}
                        coords={popupLayout.coords}
                        editorSize={popupLayout.editorSize}
                        activeIndex={activeIndex}
                        onSelect={(item) => applyRecommendation(block, item)}
                        onDismiss={() => setDismissedKey(analysisKey)}
                      />
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className={styles.blockAddBelow}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addParagraphBelow(block)}>
                  + Đoạn văn
                  <span className={styles.blockAddKeys}>
                    <kbd>{mod}</kbd>+<kbd>Enter</kbd>
                  </span>
                </button>
              </div>

              <div className={styles.blockNotes}>
                {blockNotes.map((n) => (
                  <label key={n.id} className={styles.blockNote}>
                    <span className={styles.blockNoteNum}>{n.num}</span>
                    <AutoText
                      data-note-input={n.id}
                      className={clsx(styles.input, styles.blockNoteText)}
                      value={notes[n.id] || ''}
                      maxLength={2000}
                      placeholder="Ghi chú lề…"
                      onChange={(e) => commit(blocks, { ...notes, [n.id]: e.target.value })}
                    />
                  </label>
                ))}
                {NOTEABLE(block) && (
                  <button
                    type="button"
                    className={styles.blockAddNote}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addNote(block)}
                    title="Chèn số chú thích vào chỗ con trỏ, nội dung hiện ở lề phải">
                    + ghi chú lề
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default BlockEditor;
