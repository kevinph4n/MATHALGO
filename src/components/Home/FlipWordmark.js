import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// "MATH" đứng yên, "ALGO" lật lên (như bảng số) rồi đổi màu, lặp lại
// 2 màu lật: --ma-flip-a / --ma-flip-b trong src/css/custom.css (sáng và tối khác nhau)
const HOLD_MS = 2600; // đứng yên bao lâu rồi lật
const ROLL_MS = 650; // thời gian lật (giống animation trong styles.module.css)

export default function FlipWordmark({ first = 'Math', second = 'Algo' }) {
  const [step, setStep] = useState(0);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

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
  }, []);

  const color = (n) => (n % 2 === 0 ? styles.flipA : styles.flipB);

  return (
    <span className={styles.wordmark} aria-hidden="true">
      <span>{first}</span>
      <span className={clsx(styles.flip, rolling && styles.flipRolling)}>
        {/* sizer: keeps the width, never visible */}
        <span className={styles.flipSizer}>{second}</span>
        <span className={clsx(styles.flipWord, styles.flipCurrent, color(step))}>{second}</span>
        <span className={clsx(styles.flipWord, styles.flipNext, color(step + 1))}>{second}</span>
      </span>
    </span>
  );
}
