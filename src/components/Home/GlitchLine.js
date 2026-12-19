import React, { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// same feel as the MATHALGO page transition: noise settles left to right,
// one letter comes out wrong for a moment, then the real text
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-=<>/#';
const START_DELAY = 300;
const FRAME_MS = 40; // one frame
const STEP = 3; // letters settled per frame
const WINDOW = 12; // noisy letters in front of the settled part
const WRONG_FRAMES = 3; // how long the wrong letter stays
// after the intro the line keeps glitching: a few letters flicker + the line shakes, then it is clean again
// (short flickers so it stays readable, strong enough to look on purpose)
const GLITCH_GAP_MS = [400, 1100]; // random pause between two flickers
const GLITCH_FRAMES = 4;
const GLITCH_FRAME_MS = 35;
const GLITCH_LETTERS = [2, 3]; // letters per flicker (min, max)
const BIG_EVERY = 4; // every 4th flicker is a big one (more letters, harder shake, sliced)
const BIG_LETTERS = 6;

// màn chuyển trang (src/components/PageTransition) đang che trang thì intro chạy dưới lớp che, không ai thấy
// nên đợi nó xong (sự kiện 'pagecut:idle') rồi mới chạy intro
const pageCutBusy = () => {
  const phase = document.documentElement.dataset.pageCut;
  return Boolean(phase) && phase !== 'idle';
};

// grapheme split (keeps accented letters whole)
function splitGraphemes(text) {
  const value = String(text || '');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(value), (s) => s.segment);
  }
  return Array.from(value);
}

const randomNoise = () => NOISE[Math.floor(Math.random() * NOISE.length)];
const isBlank = (ch) => /\s/.test(ch);
// letters that can be swapped (no spaces / punctuation)
const letterIndexes = (chars) => chars.map((ch, i) => (/[\p{L}\p{N}]/u.test(ch) ? i : -1)).filter((i) => i >= 0);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// a frame = list of [shown, kind, real]: kind 'real' | 'noise' | 'wait' (invisible)
// a noise letter sits on top of its (invisible) real letter, so the line never re-wraps
const realFrame = (chars) => chars.map((ch) => [ch, 'real', ch]);
const noiseAt = (frame, targets, chars) =>
  frame.map((item, i) => (targets.includes(i) ? [randomNoise(), 'noise', chars[i]] : item));

// one frame of the intro: settled | noise window | not there yet
function introFrame(chars, front) {
  return chars.map((ch, i) => {
    if (i < front) return [ch, 'real', ch];
    if (i >= front + WINDOW) return [ch, 'wait', ch];
    return isBlank(ch) ? [ch, 'real', ch] : [randomNoise(), 'noise', ch];
  });
}

// glitched line (screen readers get the plain text from the parent)
export default function GlitchLine({ text }) {
  const chars = useMemo(() => splitGraphemes(text), [text]);
  // null = show the real text; first render (same as the server) shows nothing yet
  const [shown, setShown] = useState({ frame: [], glitch: false, hidden: true });

  useEffect(() => {
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || chars.length === 0) {
      setShown(null);
      return undefined;
    }

    let timers = [];
    const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));
    const between = ([min, max]) => min + Math.floor(Math.random() * (max - min + 1));
    const letters = letterIndexes(chars);

    const run = (startDelay) => {
      // intro: settle STEP letters per frame
      const introFrames = Math.ceil(chars.length / STEP) + 1;
      for (let f = 0; f <= introFrames; f += 1) {
        later(() => setShown({ frame: introFrame(chars, f * STEP), glitch: true, hidden: false }), startDelay + f * FRAME_MS);
      }

      // one wrong letter, then the real text
      let t = startDelay + (introFrames + 1) * FRAME_MS;
      if (letters.length > 0) {
        const wrong = pick(letters);
        const wrongFrame = noiseAt(realFrame(chars), [wrong], chars);
        later(() => setShown({ frame: wrongFrame, glitch: true, hidden: false }), t);
        t += WRONG_FRAMES * FRAME_MS;
      }
      later(() => setShown(null), t);

      // then it keeps flickering
      let count = 0;
      const flicker = () => {
        timers = []; // old timers already ran
        count += 1;
        const big = count % BIG_EVERY === 0;
        const size = big ? BIG_LETTERS : between(GLITCH_LETTERS);
        const targets = Array.from({ length: size }, () => pick(letters));
        for (let f = 0; f < GLITCH_FRAMES; f += 1) {
          later(() => {
            setShown({ frame: noiseAt(realFrame(chars), targets, chars), glitch: true, big, hidden: false });
          }, f * GLITCH_FRAME_MS);
        }
        later(() => setShown(null), GLITCH_FRAMES * GLITCH_FRAME_MS);
        later(flicker, GLITCH_FRAMES * GLITCH_FRAME_MS + between(GLITCH_GAP_MS));
      };
      if (letters.length > 0) later(flicker, t + between(GLITCH_GAP_MS));
    };

    // tới từ trang khác thì trang chủ hiện ra lúc lớp che vừa rút xong, chạy intro liền
    const onCutIdle = () => run(0);
    if (pageCutBusy()) window.addEventListener('pagecut:idle', onCutIdle, { once: true });
    else run(START_DELAY);

    return () => {
      window.removeEventListener('pagecut:idle', onCutIdle);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [chars]);

  return (
    <span className={styles.glitchLine} aria-hidden="true">
      {/* real text: keeps the size, visible when no frame is playing */}
      <span className={clsx(styles.glitchReal, shown && styles.glitchRealHidden)}>{text}</span>
      {shown && !shown.hidden && (
        <span className={clsx(styles.glitchLayer, shown.glitch && styles.glitchActive, shown.big && styles.glitchBig)}>
          {shown.frame.map(([ch, kind, real], i) =>
            kind === 'noise' ? (
              <span key={i} className={styles.glitchSlot}>
                <span className={styles.glitchWait}>{real}</span>
                <span className={styles.glitchNoise}>{ch}</span>
              </span>
            ) : (
              <span key={i} className={kind === 'wait' ? styles.glitchWait : undefined}>
                {ch}
              </span>
            ),
          )}
        </span>
      )}
      <noscript>
        <style>{`.${styles.glitchReal}{visibility:visible !important}`}</style>
      </noscript>
    </span>
  );
}
