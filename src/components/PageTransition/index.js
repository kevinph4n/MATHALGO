import React, { useEffect, useRef, useState } from 'react';
import { useHistory } from '@docusaurus/router';
import styles from './styles.module.css';

// 'idle' -> 'cover' (slides up over the page) -> 'type' (wordmark) -> 'reveal' (slides away)
const WORD = 'MATHALGO';
const SPLIT = 4; // MATH | ALGO (second half in lavender)
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-=<>/#';
const COVER_MS = 240;
const FRAME_MS = 60;
const REVEAL_MS = 340;
const MAX_WAIT_MS = 1500; // never wait longer than this for the next page code

// báo cho trang mới biết lớp che còn đó hay không (GlitchLine ở trang chủ đợi 'pagecut:idle' rồi mới chạy intro)
function markCut(phase) {
  document.documentElement.dataset.pageCut = phase;
  if (phase === 'idle') window.dispatchEvent(new Event('pagecut:idle'));
}

// typed in a few frames: noise that settles left to right, one wrong letter, then the word
function buildFrames() {
  const noisy = (keep) =>
    [...WORD].map((ch, i) => (i < keep ? ch : NOISE[Math.floor(Math.random() * NOISE.length)])).join('');
  return [
    { text: noisy(1), glitch: true },
    { text: noisy(3), glitch: true },
    { text: noisy(6), glitch: true },
    { text: 'MATHALG0', glitch: true },
    { text: WORD, glitch: false },
    { text: WORD, glitch: false },
  ];
}

// first path segment: /articles/read -> 'articles', / -> ''
const section = (path) => path.split('/')[1] || '';
const cleanPath = (path) => path.replace(/\/+$/, '') || '/';

function reducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// link -> internal route worth animating, or null
function routeFromLink(link) {
  if (!link || link.hasAttribute('download')) return null;
  if (link.target && link.target !== '_self') return null;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return null;

  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null; // files (pdf, png...)

  const from = cleanPath(window.location.pathname);
  const to = cleanPath(url.pathname);
  // same page (anchors) or same section (lesson -> lesson): stay instant
  if (to === from || section(to) === section(from)) return null;
  return url.pathname + url.search + url.hash;
}

// full screen cut between the big sections of the site (home, góc học tập, bài viết, cuộc thi...)
// back / forward, anchors and moves inside one section are not animated
export default function PageTransition() {
  const history = useHistory();
  const historyRef = useRef(history);
  historyRef.current = history;
  const [phase, setPhase] = useState('idle');
  const [frame, setFrame] = useState({ text: WORD, glitch: false });
  const busy = useRef(false);
  const timers = useRef([]);

  useEffect(() => {
    const later = (fn, ms) => timers.current.push(window.setTimeout(fn, ms));
    const wait = (ms) => new Promise((resolve) => later(resolve, ms));

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (busy.current || reducedMotion()) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      const route = routeFromLink(link);
      if (!route) return;

      // stop the normal navigation, we push the route ourselves under the cover
      event.preventDefault();
      busy.current = true;
      markCut('cover');
      setFrame({ text: WORD, glitch: false });
      setPhase('cover');

      const loading = Promise.resolve(window.docusaurus?.preload?.(new URL(link.href).pathname)).catch(() => {});
      Promise.all([wait(COVER_MS), Promise.race([loading, wait(MAX_WAIT_MS)])]).then(() => {
        historyRef.current.push(route);
        setPhase('type');
        const frames = buildFrames();
        frames.forEach((item, index) => later(() => setFrame(item), index * FRAME_MS));
        const typed = frames.length * FRAME_MS + 60;
        later(() => setPhase('reveal'), typed);
        later(() => {
          setPhase('idle');
          busy.current = false;
          markCut('idle');
        }, typed + REVEAL_MS);
      });
    };

    document.addEventListener('click', onClick, true);
    const pending = timers.current;
    return () => {
      document.removeEventListener('click', onClick, true);
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const letters = [...frame.text];
  return (
    <div className={styles.cut} data-phase={phase} aria-hidden="true">
      <p className={frame.glitch ? `${styles.word} ${styles.glitch}` : styles.word}>
        <span>{letters.slice(0, SPLIT).join('')}</span>
        <span className={styles.accent}>{letters.slice(SPLIT).join('')}</span>
      </p>
    </div>
  );
}
