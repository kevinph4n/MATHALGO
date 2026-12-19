import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import styles from './about.module.css';

// lật chữ như "ALGO" ở hero (FlipWordmark.js), nhưng mỗi lần lật là 1 CHỮ KHÁC + 1 màu khác
// words = [{ text: 'là ai?', tone: 'cam' }, ...]  (tone: 'cam' | 'mint' | 'lavender', màu ở about.module.css)
// bề ngang giữ bằng chữ DÀI NHẤT -> lật qua lại kg làm dòng tiêu đề nhảy
const HOLD_MS = 2600; // đứng yên bao lâu rồi lật (giống FlipWordmark)
const ROLL_MS = 650; // thời gian lật (giống animation trong about.module.css)

export default function FlipWords({ words }) {
  const [step, setStep] = useState(0);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || words.length < 2) return undefined;

    let timer;
    const hold = () => {
      timer = window.setTimeout(() => {
        setRolling(true);
        timer = window.setTimeout(() => {
          setStep((current) => current + 1);
          setRolling(false);
          hold();
        }, ROLL_MS);
      }, HOLD_MS);
    };
    hold();
    return () => window.clearTimeout(timer);
  }, [words.length]);

  const current = words[step % words.length];
  const next = words[(step + 1) % words.length];

  return (
    <span className={clsx(styles.flip, rolling && styles.flipRolling)} aria-hidden="true">
      {/* chữ vẽ bằng CSS (::before + data-text), kg nằm trong HTML: tiêu đề mà Google / trình đọc màn hình
          đọc được vẫn gọn "Tụi mình là ai, làm gì và muốn gì?" (câu ẩn bên AboutMathAlgo.js), kg lặp chữ */}
      {/* mọi chữ chồng lên nhau, ẩn: giữ bề ngang = chữ dài nhất */}
      {words.map((word) => (
        <span key={word.text} className={styles.flipSizer} data-text={word.text} />
      ))}
      <span className={clsx(styles.flipWord, styles.flipCurrent, styles[`tone_${current.tone}`])} data-text={current.text} />
      <span className={clsx(styles.flipWord, styles.flipNext, styles[`tone_${next.tone}`])} data-text={next.text} />
    </span>
  );
}
