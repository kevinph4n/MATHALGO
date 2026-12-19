import React, { useMemo, useState } from 'react';
import MathText from '../Articles/MathText';
import styles from './styles.module.css';

const SHORT_MAX = 260;

// cắt ở khoảng trắng gần nhất, kg cắt giữa công thức (số dấu $ phía trước phải chẵn)
function shorten(text) {
  if (text.length <= SHORT_MAX) return null;
  let dollars = 0;
  let cut = -1;
  for (let i = 0; i < text.length && i <= SHORT_MAX; i += 1) {
    const ch = text[i];
    if (ch === '\\') {
      i += 1;
    } else if (ch === '$') {
      dollars += 1;
    } else if (/\s/.test(ch) && dollars % 2 === 0) {
      cut = i;
    }
  }
  if (cut < SHORT_MAX / 2) return null;
  return `${text.slice(0, cut).replace(/[\s,.;:]+$/, '')}…`;
}

// tóm tắt kiểu arXiv, dài thì hiện 1 đoạn đầu kèm nút xem thêm
export default function AbstractPreview({ text }) {
  const full = String(text ?? '').trim();
  const short = useMemo(() => shorten(full), [full]);
  const [open, setOpen] = useState(false);

  if (!full) return null;

  return (
    <p className={styles.abstract}>
      <strong className={styles.abstractLabel}>Tóm tắt:</strong>{' '}
      <MathText text={open || !short ? full : short} sidenotes={false} xrefs={false} />
      {short && (
        <>
          {' '}
          <button type="button" className={styles.abstractToggle} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '△ Thu gọn' : '▽ Xem thêm'}
          </button>
        </>
      )}
    </p>
  );
}
