import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import MathText from './MathText';
import styles from './styles.module.css';

// '[chữ](https://...)' -> 'chữ' (mục lục là link rồi, kg lồng link)
const plainHeading = (text) => String(text ?? '').replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1');

// mục lục: ## = mục, ### = mục con, tô đậm mục đang đọc
export default function ArticleToc({ headings }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!headings.length) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = 120; // dưới navbar một chút
      let current = '';
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (el && el.getBoundingClientRect().top - offset <= 0) current = heading.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  return (
    <nav className={styles.toc} aria-label="Mục lục">
      <div className={styles.tocTitle}>Mục lục</div>
      <ul>
        {headings.map((heading) => (
          <li key={heading.id} className={clsx(heading.level === 3 && styles.tocSub)}>
            <a
              href={`#${heading.id}`}
              className={clsx(active === heading.id && styles.tocActive)}
              aria-current={active === heading.id ? 'location' : undefined}>
              <MathText text={plainHeading(heading.text)} sidenotes={false} xrefs={false} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
