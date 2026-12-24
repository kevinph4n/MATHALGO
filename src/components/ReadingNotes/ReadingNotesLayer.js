import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import {
  DEFAULT_NOTE_COLOR,
  READING_NOTE_COLORS,
  normalizeColor,
  useReadingNotes,
} from '../../lib/readingNotes';
import {
  BADGE_ATTR,
  IDS_ATTR,
  MARK_ATTR,
  UI_ATTR,
  applyHighlights,
  captureSelection,
  scrollToHighlight,
  unwrapHighlights,
} from '../../lib/textAnchor';
import './highlights.css';
import styles from './styles.module.css';

const LAST_COLOR_KEY = 'mathalgo:readingNotes:lastColor';

function readLastColor() {
  try {
    return normalizeColor(window.localStorage.getItem(LAST_COLOR_KEY) || DEFAULT_NOTE_COLOR);
  } catch {
    return DEFAULT_NOTE_COLOR;
  }
}

function writeLastColor(color) {
  try {
    window.localStorage.setItem(LAST_COLOR_KEY, normalizeColor(color));
  } catch {
    // ignore
  }
}

function clampToolbarPos(rect, width = 236, height = 42) {
  const pad = 10;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const centerX = rect.anchorX ?? rect.left + (rect.width || 0) / 2;
  const left = Math.min(Math.max(centerX - width / 2, pad), Math.max(pad, vw - width - pad));
  const above = (rect.firstTop ?? rect.top) - height - 10;
  const below = (rect.lastBottom ?? rect.bottom) + 10;
  const top = above >= pad ? above : Math.min(below, Math.max(pad, vh - height - pad));
  return { top, left };
}

function clampPopoverPos(rect, width = 330, height = 220) {
  const pad = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const centerX = rect.anchorX ?? rect.left + (rect.width || 0) / 2;
  const left = Math.min(Math.max(centerX - width / 2, pad), Math.max(pad, vw - width - pad));
  const below = (rect.lastBottom ?? rect.bottom) + 10;
  const above = (rect.firstTop ?? rect.top) - height - 10;
  let top = below;
  if (below + height > vh - pad && above >= pad) {
    top = above;
  } else if (below + height > vh - pad) {
    top = Math.max(pad, vh - height - pad);
  }
  return { top, left };
}

function ColorSwatches({ value, onPick, titlePrefix = 'Màu' }) {
  return (
    <div className={styles.swatches} role="group" aria-label="Chọn màu highlight">
      {READING_NOTE_COLORS.map((c) => (
        <button
          key={c.key}
          type="button"
          className={clsx(styles.swatch, value === c.key && styles.swatchActive)}
          data-rn-color={c.key}
          aria-label={`${titlePrefix} ${c.label}`}
          title={c.label}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(c.key)}
        />
      ))}
    </div>
  );
}

function NoteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function BookmarkNoteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z" />
      <path d="M15 3v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  );
}

/**
 * Lớp highlight + ghi chú cá nhân khi đọc bài.
 * - targetId: 'doc:<id>' (Góc Học Tập) hoặc 'article:<id>' (Bài viết)
 * - containerRef (tuỳ chọn): trỏ tới DOM chứa nội dung bài. Nếu bỏ qua, tự tìm `.theme-doc-markdown` trong `<article>` gần nhất.
 * - contentKey (tuỳ chọn): đổi khi nội dung bài đổi (vd chuyển phiên bản bài viết) để tô lại.
 */
export default function ReadingNotesLayer({ targetId, containerRef = null, contentKey = '' }) {
  const markerRef = useRef(null);
  const textareaRef = useRef(null);
  const toastTimerRef = useRef(null);
  const applyingRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [defaultColor, setDefaultColor] = useState(DEFAULT_NOTE_COLOR);
  const [containerEl, setContainerEl] = useState(null);
  const [mutationTick, setMutationTick] = useState(0);

  // toolbar khi bôi đen: { exact, prefix, suffix, fallback_start, rect }
  const [toolbar, setToolbar] = useState(null);
  // composer tạo note mới: { exact, prefix, suffix, fallback_start, rect, color, note }
  const [composer, setComposer] = useState(null);
  // popover xem/sửa item đã lưu: { id, rect, editing, draftNote }
  const [activePopover, setActivePopover] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'note' | 'highlight'
  const [unmatchedIds, setUnmatchedIds] = useState(() => new Set());
  const [toast, setToast] = useState('');

  const { items, loaded, error, signedIn, createItem, updateItem, deleteItem, clearError } =
    useReadingNotes(targetId);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  useEffect(() => {
    setMounted(true);
    setDefaultColor(readLastColor());
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // tìm container DOM chứa nội dung bài
  useEffect(() => {
    if (!mounted) return undefined;
    const findEl = () => {
      if (containerRef && containerRef.current) return containerRef.current;
      const article = markerRef.current?.closest('article');
      if (!article) return null;
      return article.querySelector('.theme-doc-markdown') || article;
    };
    setContainerEl(findEl());
    const raf = window.requestAnimationFrame(() => setContainerEl(findEl()));
    return () => window.cancelAnimationFrame(raf);
  }, [mounted, containerRef, targetId, contentKey]);

  // đổi bài thì đóng các popover cũ
  useEffect(() => {
    setToolbar(null);
    setComposer(null);
    setActivePopover(null);
  }, [targetId, contentKey]);

  // theo dõi thay đổi DOM do người đọc mở/thu gọn chứng minh để tô lại highlight
  useEffect(() => {
    if (!containerEl || typeof MutationObserver === 'undefined') return undefined;
    const observer = new MutationObserver((records) => {
      if (applyingRef.current) return;
      const meaningful = records.some((r) => {
        if (r.type !== 'childList') return false;
        const nodes = [...r.addedNodes, ...r.removedNodes];
        return nodes.some((n) => {
          if (n.nodeType !== 1) return false;
          if (n.hasAttribute?.(MARK_ATTR) || n.hasAttribute?.(BADGE_ATTR) || n.hasAttribute?.(UI_ATTR)) {
            return false;
          }
          return true;
        });
      });
      if (meaningful) setMutationTick((t) => t + 1);
    });
    observer.observe(containerEl, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [containerEl]);

  // áp dụng highlights + badges mỗi khi danh sách hoặc DOM đổi
  useEffect(() => {
    if (!containerEl || !loaded) return undefined;
    applyingRef.current = true;
    const missing = applyHighlights(containerEl, items, { activeId: activePopover?.id ?? null });
    setUnmatchedIds(missing);
    applyingRef.current = false;
    return undefined;
  }, [containerEl, loaded, items, activePopover?.id, mutationTick, contentKey]);

  // trả DOM về nguyên trạng khi rời trang / unmount
  useEffect(() => {
    if (!containerEl) return undefined;
    return () => {
      applyingRef.current = true;
      unwrapHighlights(containerEl);
      applyingRef.current = false;
    };
  }, [containerEl]);

  // focus textarea khi mở composer hoặc chuyển sang sửa
  useEffect(() => {
    if (composer || activePopover?.editing) {
      const id = window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          const len = textareaRef.current.value.length;
          textareaRef.current.setSelectionRange(len, len);
        }
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [composer, activePopover?.editing]);

  // bắt sự kiện bôi đen trong container để hiện toolbar nổi
  useEffect(() => {
    if (!containerEl) return undefined;

    let timer = null;
    const checkSelection = () => {
      if (composer) return;
      const cap = captureSelection(containerEl);
      if (cap) {
        setToolbar(cap);
      } else {
        setToolbar(null);
      }
    };

    const onPointerUp = (e) => {
      if (e.target?.closest?.(`[${UI_ATTR}]`)) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(checkSelection, 20);
    };

    const onKeyUp = (e) => {
      if (e.key === 'Escape') {
        setToolbar(null);
        setComposer(null);
        setActivePopover(null);
        return;
      }
      if (e.shiftKey || e.key === 'a' || e.key === 'A') {
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(checkSelection, 20);
      }
    };

    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setToolbar(null);
      }
    };

    const onClick = (e) => {
      if (!containerEl.contains(e.target)) return;
      const badge = e.target.closest?.(`[${BADGE_ATTR}]`);
      if (badge) {
        e.preventDefault();
        e.stopPropagation();
        const id = badge.getAttribute(BADGE_ATTR);
        const item = items.find((it) => it.id === id);
        if (!item) return;
        setToolbar(null);
        setComposer(null);
        setActivePopover({
          id: item.id,
          rect: badge.getBoundingClientRect(),
          editing: false,
          draftNote: item.note || '',
        });
        return;
      }

      const mark = e.target.closest?.(`[${MARK_ATTR}]`);
      if (mark) {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) return; // người dùng đang kéo bôi đen mới
        const link = e.target.closest?.('a');
        if (link) {
          e.preventDefault();
        }
        e.stopPropagation();
        const id = mark.getAttribute(MARK_ATTR) || (mark.getAttribute(IDS_ATTR) || '').split(',')[0];
        const item = items.find((it) => it.id === id);
        if (!item) return;
        setToolbar(null);
        setComposer(null);
        setActivePopover({
          id: item.id,
          rect: mark.getBoundingClientRect(),
          editing: false,
          draftNote: item.note || '',
        });
      }
    };

    const onKeyDownBadge = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const badge = e.target.closest?.(`[${BADGE_ATTR}]`);
      if (!badge || !containerEl.contains(badge)) return;
      e.preventDefault();
      const id = badge.getAttribute(BADGE_ATTR);
      const item = items.find((it) => it.id === id);
      if (!item) return;
      setToolbar(null);
      setComposer(null);
      setActivePopover({
        id: item.id,
        rect: badge.getBoundingClientRect(),
        editing: false,
        draftNote: item.note || '',
      });
    };

    document.addEventListener('mouseup', onPointerUp);
    document.addEventListener('touchend', onPointerUp, { passive: true });
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('selectionchange', onSelectionChange);
    containerEl.addEventListener('click', onClick);
    containerEl.addEventListener('keydown', onKeyDownBadge);

    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('mouseup', onPointerUp);
      document.removeEventListener('touchend', onPointerUp);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('selectionchange', onSelectionChange);
      containerEl.removeEventListener('click', onClick);
      containerEl.removeEventListener('keydown', onKeyDownBadge);
    };
  }, [containerEl, composer, items]);

  // bấm ra ngoài popover / drawer / toolbar để đóng gọn
  useEffect(() => {
    if (!activePopover && !composer) return undefined;
    const onMouseDown = (e) => {
      if (e.target?.closest?.(`[${UI_ATTR}]`)) return;
      if (e.target?.closest?.(`[${BADGE_ATTR}]`) || e.target?.closest?.(`[${MARK_ATTR}]`)) return;
      setComposer(null);
      setActivePopover(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setComposer(null);
        setActivePopover(null);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [activePopover, composer]);

  // Esc đóng drawer
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const activeItem = useMemo(
    () => (activePopover ? items.find((it) => it.id === activePopover.id) || null : null),
    [activePopover, items],
  );

  // đóng popover nếu item đã bị xoá
  useEffect(() => {
    if (activePopover && !activeItem) {
      setActivePopover(null);
    }
  }, [activePopover, activeItem]);

  const handleQuickHighlight = async (color) => {
    if (!toolbar) return;
    setDefaultColor(color);
    writeLastColor(color);
    const snap = toolbar;
    setToolbar(null);
    window.getSelection()?.removeAllRanges();
    const saved = await createItem({
      exact: snap.exact,
      prefix: snap.prefix,
      suffix: snap.suffix,
      fallback_start: snap.fallback_start,
      color,
      note: '',
    });
    if (saved) showToast('Đã highlight');
  };

  const handleOpenNoteComposer = () => {
    if (!toolbar) return;
    setComposer({
      exact: toolbar.exact,
      prefix: toolbar.prefix,
      suffix: toolbar.suffix,
      fallback_start: toolbar.fallback_start,
      rect: toolbar.rect,
      color: defaultColor,
      note: '',
    });
    setToolbar(null);
    setActivePopover(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleSaveComposer = async () => {
    if (!composer) return;
    const snap = composer;
    setDefaultColor(snap.color);
    writeLastColor(snap.color);
    setComposer(null);
    const saved = await createItem({
      exact: snap.exact,
      prefix: snap.prefix,
      suffix: snap.suffix,
      fallback_start: snap.fallback_start,
      color: snap.color,
      note: snap.note,
    });
    if (saved) {
      showToast(saved.note_number ? `Đã lưu note (${saved.note_number})` : 'Đã highlight');
    }
  };

  const handleRecolorActive = async (color) => {
    if (!activeItem) return;
    setDefaultColor(color);
    writeLastColor(color);
    await updateItem(activeItem.id, { color });
  };

  const handleSaveEdit = async () => {
    if (!activeItem || !activePopover) return;
    const draft = activePopover.draftNote;
    const hadNote = Boolean(activeItem.note);
    setActivePopover(null);
    const updated = await updateItem(activeItem.id, { note: draft });
    if (!updated) return;
    if (updated.note_number && !hadNote) {
      showToast(`Đã thêm note (${updated.note_number})`);
    } else if (!updated.note && hadNote) {
      showToast('Đã chuyển về highlight');
    } else {
      showToast('Đã cập nhật note');
    }
  };

  const handleDelete = async (id) => {
    if (activePopover?.id === id) setActivePopover(null);
    const ok = await deleteItem(id);
    if (ok) showToast('Đã xoá');
  };

  const handleJump = (item) => {
    if (window.innerWidth < 768) setDrawerOpen(false);
    const ok = scrollToHighlight(containerEl, item.id);
    if (!ok) {
      showToast('Không tìm thấy đoạn gốc trong bản hiện tại');
    }
  };

  const handleEditFromDrawer = (e, item) => {
    e.stopPropagation();
    const ok = scrollToHighlight(containerEl, item.id);
    if (window.innerWidth < 768) setDrawerOpen(false);
    const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(item.id) : item.id.replace(/"/g, '\\"');
    const anchorEl = containerEl?.querySelector(
      `[${BADGE_ATTR}="${escaped}"], [${MARK_ATTR}="${escaped}"]`,
    );
    const rect = ok && anchorEl
      ? anchorEl.getBoundingClientRect()
      : { top: 120, bottom: 140, left: window.innerWidth / 2, right: window.innerWidth / 2, width: 0 };
    window.setTimeout(() => {
      setActivePopover({
        id: item.id,
        rect: anchorEl ? anchorEl.getBoundingClientRect() : rect,
        editing: true,
        draftNote: item.note || '',
      });
    }, ok ? 180 : 0);
  };

  const noteCount = useMemo(() => items.filter((it) => Boolean(it.note)).length, [items]);
  const highlightCount = items.length - noteCount;
  const filteredItems = useMemo(() => {
    if (filter === 'note') return items.filter((it) => Boolean(it.note));
    if (filter === 'highlight') return items.filter((it) => !it.note);
    return items;
  }, [items, filter]);

  const toolbarPos = toolbar ? clampToolbarPos(toolbar.rect) : null;
  const composerPos = composer ? clampPopoverPos(composer.rect) : null;
  const popoverPos = activePopover ? clampPopoverPos(activePopover.rect) : null;

  return (
    <>
      <span ref={markerRef} style={{ display: 'none' }} aria-hidden="true" />
      {mounted &&
        createPortal(
          <>
            {/* Thanh công cụ nổi ngay khi bôi đen */}
            {toolbar && toolbarPos && (
              <div
                className={styles.toolbar}
                style={{ top: toolbarPos.top, left: toolbarPos.left }}
                {...{ [UI_ATTR]: 'true' }}
                role="toolbar"
                aria-label="Highlight hoặc ghi chú">
                <ColorSwatches value={defaultColor} onPick={handleQuickHighlight} titlePrefix="Highlight màu" />
                <span className={styles.toolbarDivider} aria-hidden="true" />
                <button
                  type="button"
                  className={styles.toolbarBtn}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleOpenNoteComposer}>
                  <NoteIcon />
                  Note
                </button>
              </div>
            )}

            {/* Ô nhập note mới (tự ẩn sau khi lưu và gắn số (n)) */}
            {composer && composerPos && (
              <div
                className={styles.popover}
                style={{ top: composerPos.top, left: composerPos.left }}
                data-rn-color={composer.color}
                {...{ [UI_ATTR]: 'true' }}
                role="dialog"
                aria-label="Thêm ghi chú">
                <div className={styles.popoverHeader}>
                  <span className={styles.popoverTitle}>Thêm ghi chú</span>
                  <ColorSwatches
                    value={composer.color}
                    onPick={(color) => setComposer((cur) => (cur ? { ...cur, color } : cur))}
                  />
                </div>
                <p className={styles.quotePreview}>{composer.exact}</p>
                <textarea
                  ref={textareaRef}
                  className={styles.textarea}
                  placeholder="Ghi nhanh ý chính của bạn..."
                  value={composer.note}
                  maxLength={4000}
                  onChange={(e) => setComposer((cur) => (cur ? { ...cur, note: e.target.value } : cur))}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveComposer();
                    }
                  }}
                />
                <div className={styles.popoverFooter}>
                  <span className={styles.popoverHint}>⌘/Ctrl + Enter để lưu</span>
                  <div className={styles.actions}>
                    <button type="button" className={styles.btnGhost} onClick={() => setComposer(null)}>
                      Hủy
                    </button>
                    <button type="button" className={styles.btnPrimary} onClick={handleSaveComposer}>
                      Lưu
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Popover xem / đổi màu / sửa / xoá highlight hoặc note */}
            {activeItem && activePopover && popoverPos && (
              <div
                className={styles.popover}
                style={{ top: popoverPos.top, left: popoverPos.left }}
                data-rn-color={activeItem.color}
                {...{ [UI_ATTR]: 'true' }}
                role="dialog"
                aria-label={activeItem.note_number ? `Ghi chú (${activeItem.note_number})` : 'Highlight'}>
                <div className={styles.popoverHeader}>
                  <span className={styles.popoverTitle}>
                    {activeItem.note_number ? (
                      <>
                        <span className={styles.numPill}>({activeItem.note_number})</span>
                        Ghi chú
                      </>
                    ) : (
                      'Highlight'
                    )}
                  </span>
                  <ColorSwatches value={activeItem.color} onPick={handleRecolorActive} />
                </div>

                {activePopover.editing ? (
                  <>
                    <p className={styles.quotePreview}>{activeItem.exact}</p>
                    <textarea
                      ref={textareaRef}
                      className={styles.textarea}
                      placeholder="Để trống nếu chỉ muốn giữ highlight..."
                      value={activePopover.draftNote}
                      maxLength={4000}
                      onChange={(e) =>
                        setActivePopover((cur) => (cur ? { ...cur, draftNote: e.target.value } : cur))
                      }
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveEdit();
                        }
                      }}
                    />
                    <div className={styles.popoverFooter}>
                      <span className={styles.popoverHint}>⌘/Ctrl + Enter</span>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.btnGhost}
                          onClick={() =>
                            setActivePopover((cur) =>
                              cur ? { ...cur, editing: false, draftNote: activeItem.note || '' } : cur,
                            )
                          }>
                          Hủy
                        </button>
                        <button type="button" className={styles.btnPrimary} onClick={handleSaveEdit}>
                          Lưu
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {activeItem.note ? (
                      <p className={styles.noteBody}>{activeItem.note}</p>
                    ) : (
                      <p className={styles.quotePreview}>{activeItem.exact}</p>
                    )}
                    <div className={styles.popoverFooter}>
                      <button
                        type="button"
                        className={styles.btnDanger}
                        onClick={() => handleDelete(activeItem.id)}>
                        Xóa
                      </button>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          onClick={() =>
                            setActivePopover((cur) =>
                              cur ? { ...cur, editing: true, draftNote: activeItem.note || '' } : cur,
                            )
                          }>
                          {activeItem.note ? 'Sửa note' : 'Thêm note'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Nút nổi mở danh sách ghi chú của bài */}
            {loaded && (
              <button
                type="button"
                className={styles.fab}
                {...{ [UI_ATTR]: 'true' }}
                onClick={() => setDrawerOpen(true)}
                aria-label={`Mở danh sách ghi chú của bài (${items.length})`}>
                <BookmarkNoteIcon />
                <span>Ghi chú</span>
                {items.length > 0 && <span className={styles.fabCount}>{items.length}</span>}
              </button>
            )}

            {/* Drawer danh sách ghi chú & highlight */}
            {drawerOpen && (
              <>
                <div
                  className={styles.backdrop}
                  {...{ [UI_ATTR]: 'true' }}
                  onClick={() => setDrawerOpen(false)}
                />
                <aside
                  className={styles.drawer}
                  {...{ [UI_ATTR]: 'true' }}
                  role="dialog"
                  aria-label="Ghi chú của bài">
                  <div className={styles.drawerHeader}>
                    <div>
                      <h2 className={styles.drawerTitle}>Ghi chú của bài</h2>
                      <p className={styles.drawerMeta}>
                        {noteCount} note · {highlightCount} highlight
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.closeBtn}
                      aria-label="Đóng"
                      onClick={() => setDrawerOpen(false)}>
                      ×
                    </button>
                  </div>

                  <div className={styles.filterRow} role="tablist" aria-label="Lọc ghi chú">
                    {[
                      { key: 'all', label: `Tất cả (${items.length})` },
                      { key: 'note', label: `Có note (${noteCount})` },
                      { key: 'highlight', label: `Highlight (${highlightCount})` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={filter === tab.key}
                        className={clsx(styles.filterTab, filter === tab.key && styles.filterTabActive)}
                        onClick={() => setFilter(tab.key)}>
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {!signedIn && (
                    <div className={styles.guestBanner}>
                      Đang lưu tạm trên trình duyệt này.{' '}
                      <Link to="/login" onClick={() => setDrawerOpen(false)}>
                        Đăng nhập
                      </Link>{' '}
                      để đồng bộ mọi thiết bị.
                    </div>
                  )}

                  {error && (
                    <div className={styles.errorBanner} role="alert">
                      {error}{' '}
                      <button type="button" className={styles.iconBtn} onClick={clearError}>
                        Ẩn
                      </button>
                    </div>
                  )}

                  <div className={styles.drawerList}>
                    {filteredItems.length === 0 ? (
                      <div className={styles.emptyState}>
                        {items.length === 0 ? (
                          <>
                            Chưa có ghi chú nào.
                            <br />
                            Bôi đen bất kỳ đoạn chữ nào trong bài để highlight hoặc thêm note nhanh.
                          </>
                        ) : (
                          'Không có mục nào khớp bộ lọc này.'
                        )}
                      </div>
                    ) : (
                      filteredItems.map((item) => {
                        const isMissing = unmatchedIds.has(item.id);
                        return (
                          <div
                            key={item.id}
                            className={styles.card}
                            data-rn-color={item.color}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleJump(item)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleJump(item);
                              }
                            }}>
                            <div className={styles.cardHead}>
                              <span className={styles.cardTag}>
                                {item.note_number ? (
                                  <>
                                    <span className={styles.numPill}>({item.note_number})</span>
                                    Note
                                  </>
                                ) : (
                                  <>
                                    <span className={styles.dot} aria-hidden="true" />
                                    Highlight
                                  </>
                                )}
                              </span>
                              <div className={styles.cardActions}>
                                <button
                                  type="button"
                                  className={styles.iconBtn}
                                  onClick={(e) => handleEditFromDrawer(e, item)}>
                                  {item.note ? 'Sửa' : 'Thêm note'}
                                </button>
                                <button
                                  type="button"
                                  className={clsx(styles.iconBtn, styles.iconBtnDanger)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(item.id);
                                  }}>
                                  Xóa
                                </button>
                              </div>
                            </div>
                            <p className={styles.cardQuote}>{item.exact}</p>
                            {item.note && <p className={styles.cardNote}>{item.note}</p>}
                            {isMissing && (
                              <p className={styles.cardWarning}>
                                Không tìm thấy đoạn gốc (bài có thể đã được chỉnh sửa).
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>
              </>
            )}

            {/* Toast ngắn gọn */}
            {toast && (
              <div className={styles.toast} {...{ [UI_ATTR]: 'true' }} role="status" aria-live="polite">
                {toast}
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}
