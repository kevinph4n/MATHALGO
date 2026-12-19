import React, { useMemo } from 'react';
import clsx from 'clsx';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import styles from './styles.module.css';

const KATEX_PREVIEW_OPTIONS = {
  throwOnError: false,
  trust: false,
  strict: 'ignore',
  output: 'html',
  displayMode: false,
};

const QUICK_TOOLS = [
  { id: 'inline', label: '$…$', title: 'Công thức trong dòng', wrap: ['$', '$', 'x^2'] },
  { id: 'display', label: '$$…$$', title: 'Khối công thức', wrap: ['$$\n', '\n$$', 'x^2'] },
  { id: 'frac', label: '\\frac', title: 'Phân số', insert: '\\frac{}{}', caretBack: 3 },
  { id: 'sqrt', label: '\\sqrt', title: 'Căn bậc hai', wrap: ['\\sqrt{', '}', 'x'] },
  { id: 'sum', label: '\\sum', title: 'Tổng sigma', insert: '\\sum_{i=1}^{n} ', caretBack: 0 },
  { id: 'int', label: '\\int', title: 'Tích phân', insert: '\\int_{a}^{b} ', caretBack: 0 },
  { id: 'lim', label: '\\lim', title: 'Giới hạn', insert: '\\lim_{n \\to \\infty} ', caretBack: 0 },
  { id: 'thm', label: '::: thm', title: 'Khối Định lý', insert: '::: theorem \n\n:::', caretBack: 4 },
];

const CONTEXT_LABELS = {
  text: 'Đang gõ văn bản',
  inline: 'Trong công thức $…$',
  display: 'Trong khối $$…$$',
  code: 'Trong khối code',
};

function TexPreview({ tex }) {
  const html = useMemo(() => {
    if (!tex) return '';
    try {
      return katex.renderToString(tex, KATEX_PREVIEW_OPTIONS);
    } catch {
      return '';
    }
  }, [tex]);
  if (!html) return null;
  return <span className={styles.rcmMath} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Hộp công cụ chức năng nằm bên trái khung soạn LaTeX (trên màn hình hẹp tự xếp gọn phía trên).
 */
export function LatexToolbox({
  recommendEnabled,
  onToggleRecommend,
  liveMathEnabled,
  onToggleLiveMath,
  contextMode,
  onQuickTool,
  showBlockEnvTool = true,
}) {
  const tools = showBlockEnvTool ? QUICK_TOOLS : QUICK_TOOLS.filter((t) => t.id !== 'thm');
  return (
    <aside className={styles.latexToolbox} aria-label="Hộp công cụ chức năng LaTeX">
      <div className={styles.latexToolboxCard}>
        <div className={styles.latexToolboxHead}>Hộp công cụ</div>

        <button
          type="button"
          aria-pressed={recommendEnabled}
          className={clsx(styles.rcmToggleBtn, recommendEnabled && styles.rcmToggleBtnOn)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleRecommend}>
          <span className={styles.rcmToggleLabel}>
            <span className={styles.rcmDot} aria-hidden="true" />
            Recommend
          </span>
          <span className={styles.rcmToggleState}>{recommendEnabled ? 'Bật' : 'Tắt'}</span>
        </button>

        <button
          type="button"
          aria-pressed={liveMathEnabled}
          title="Hiển thị trực tiếp công thức KaTeX ngay khi viết (nhấn vào công thức để sửa)"
          className={clsx(styles.rcmToggleBtn, liveMathEnabled && styles.rcmToggleBtnOn)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleLiveMath}>
          <span className={styles.rcmToggleLabel}>
            <span className={styles.rcmDot} aria-hidden="true" />
            Xem công thức
          </span>
          <span className={styles.rcmToggleState}>{liveMathEnabled ? 'Bật' : 'Tắt'}</span>
        </button>

        <div className={styles.latexToolDivider} />

        <div className={styles.latexToolSub}>Chèn nhanh LaTeX</div>
        <div className={styles.latexToolGrid}>
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={styles.latexToolBtn}
              title={tool.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onQuickTool(tool)}>
              {tool.label}
            </button>
          ))}
        </div>

        <div className={styles.latexContextMeta}>
          <span className={styles.latexContextPill}>{CONTEXT_LABELS[contextMode] || CONTEXT_LABELS.text}</span>
          {recommendEnabled && <span className={styles.latexShortcutHint}>Tab chọn · Esc bỏ qua</span>}
        </div>
      </div>
    </aside>
  );
}

/**
 * Pop-up gợi ý & auto-correct LaTeX hiển thị ngay tại đoạn text đang gõ.
 */
export function LatexRecommendPopup({ analysis, coords, editorSize, activeIndex, onSelect, onDismiss }) {
  if (!analysis || !analysis.items || analysis.items.length === 0) return null;

  const popupWidth = 310;
  const maxLeft = Math.max(8, (editorSize?.width || 600) - popupWidth - 10);
  const left = Math.max(8, Math.min(coords?.left ?? 16, maxLeft));

  const lineHeight = coords?.lineHeight || 22;
  const rawTop = (coords?.top ?? 24) + lineHeight + 6;
  const estimatedHeight = Math.min(250, 62 + analysis.items.length * 42);
  const placeAbove = editorSize?.height && rawTop + estimatedHeight > editorSize.height - 8 && (coords?.top ?? 0) > estimatedHeight;
  const top = placeAbove ? Math.max(6, (coords?.top ?? 24) - estimatedHeight - 6) : Math.max(6, rawTop);

  const hasFix = analysis.items.some((item) => item.kind === 'fix');

  return (
    <div
      className={styles.rcmPopup}
      style={{ top: `${top}px`, left: `${left}px` }}
      role="listbox"
      aria-label="Gợi ý LaTeX theo ngữ cảnh">
      <div className={styles.rcmHeader}>
        <span className={clsx(styles.rcmBadge, hasFix ? styles.rcmBadgeFix : styles.rcmBadgeSuggest)}>
          {hasFix ? 'Auto-correct' : 'Recommend'}
        </span>
        {analysis.targetLabel && (
          <code className={styles.rcmTarget} title={analysis.targetLabel}>
            {analysis.targetLabel}
          </code>
        )}
        <span className={styles.spacer} />
        <button
          type="button"
          className={styles.rcmClose}
          aria-label="Bỏ qua gợi ý"
          title="Bỏ qua gợi ý (Esc)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onDismiss}>
          ×
        </button>
      </div>

      <div className={styles.rcmList}>
        {analysis.items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={idx === activeIndex}
            className={clsx(styles.rcmItem, idx === activeIndex && styles.rcmItemActive)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(item)}>
            <span className={styles.rcmItemMain}>
              <span className={styles.rcmItemLabel}>{item.label}</span>
              <code className={styles.rcmItemCode}>{item.previewText}</code>
            </span>
            {item.previewTex && <TexPreview tex={item.previewTex} />}
          </button>
        ))}
      </div>

      <div className={styles.rcmFooter}>Nhấn để áp dụng · Tab chọn nhanh</div>
    </div>
  );
}
