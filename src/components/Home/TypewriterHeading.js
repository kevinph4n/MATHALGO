import React, { useEffect, useMemo, useState } from 'react';
import GlitchLine from './GlitchLine';
import styles from './styles.module.css';

// typing speed (ms)
const START_DELAY = 250;
const TITLE_SPEED = 75;
const PAUSE_BETWEEN = 350;
const TAGLINE_SPEED = 28;
const CARET_LINGER = 2400;

// grapheme split (keeps accented letters whole)
function splitGraphemes(text) {
  const value = String(text || '');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(value), (s) => s.segment);
  }
  return Array.from(value);
}

// typed text + caret + hidden rest (keeps final line breaks, no layout shift)
function TypedLine({ chars, shown, caret }) {
  return (
    <span aria-hidden="true">
      {chars.slice(0, shown).join('')}
      {caret && <span className={styles.caret} />}
      <span className={styles.rest}>{chars.slice(shown).join('')}</span>
    </span>
  );
}

// typewriter heading (sr-only full text, reduced motion, noscript fallback)
// titleNode: custom title (e.g. FlipWordmark) shown as is, only the tagline is typed
// taglineEffect: 'type' (typewriter) or 'glitch' (GlitchLine, like the page transition)
export default function TypewriterHeading({ title, tagline, titleStyle, taglineStyle, titleClassName, taglineClassName, titleNode, taglineEffect = 'type' }) {
  const titleChars = useMemo(() => (titleNode ? [] : splitGraphemes(title)), [title, titleNode]);
  const glitch = taglineEffect === 'glitch';
  const taglineChars = useMemo(() => (glitch ? [] : splitGraphemes(tagline)), [tagline, glitch]);
  const titleLen = titleChars.length;
  const total = titleLen + taglineChars.length;

  // same first render on server and client (hydration)
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || total === 0) {
      setCount(total);
      setDone(true);
      return undefined;
    }

    let typed = 0;
    let timer;

    const tick = () => {
      typed += 1;
      setCount(typed);
      if (typed >= total) {
        timer = setTimeout(() => setDone(true), CARET_LINGER);
        return;
      }
      let delay = typed < titleLen ? TITLE_SPEED : TAGLINE_SPEED;
      if (typed === titleLen) delay = PAUSE_BETWEEN;
      timer = setTimeout(tick, delay);
    };

    setCount(0);
    setDone(false);
    timer = setTimeout(tick, START_DELAY);
    return () => clearTimeout(timer);
  }, [total, titleLen]);

  const titleShown = Math.min(count, titleLen);
  const taglineShown = Math.max(0, count - titleLen);
  const caretOnTitle = count < titleLen;

  return (
    <>
      <h1 style={titleStyle} className={titleClassName}>
        <span className={styles.srOnly}>{title}</span>
        {titleNode || <TypedLine chars={titleChars} shown={titleShown} caret={!done && caretOnTitle} />}
      </h1>
      <p style={taglineStyle} className={taglineClassName}>
        <span className={styles.srOnly}>{tagline}</span>
        {glitch ? (
          <GlitchLine text={tagline} />
        ) : (
          <TypedLine chars={taglineChars} shown={taglineShown} caret={!done && !caretOnTitle} />
        )}
      </p>
      <noscript>
        <style>{`.${styles.rest}{visibility:visible !important}`}</style>
      </noscript>
    </>
  );
}
