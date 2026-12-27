import React, { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import CodeBlock from '@theme/CodeBlock';
import { parseArticleDocument } from '../../lib/articleFormat';
import MathText, { Formula, SidenoteContext } from './MathText';
import ArticleImage from './ArticleImage';
import styles from './styles.module.css';

// phát biểu in nghiêng (giống LaTeX): định lý, bổ đề, hệ quả
const ITALIC_KINDS = ['theorem', 'lemma', 'corollary'];

// "Định lý 3.1 (Karatsuba)."
function EnvHead({ block }) {
  return (
    <span className={styles.envHead}>
      {block.name}
      {block.number ? ` ${block.number}` : ''}
      {block.title && (
        <span className={styles.envTitle}>
          {' ('}
          <MathText text={block.title} sidenotes={false} />)
        </span>
      )}
      .{' '}
    </span>
  );
}

// tiêu đề block nằm chung dòng với đoạn đầu (nếu block mở đầu bằng 1 đoạn văn)
function EnvContent({ block, imageFolder, qed = false }) {
  const [first, ...rest] = block.children;
  const inlineHead = first && first.type === 'p';
  const qedMark = <span className={styles.qed} aria-label="hết chứng minh">∎</span>;
  const lastIsP = block.children.length > 0 && block.children[block.children.length - 1].type === 'p';
  return (
    <>
      {inlineHead ? (
        <p>
          <EnvHead block={block} />
          <MathText text={first.text} />
          {qed && rest.length === 0 && qedMark}
        </p>
      ) : (
        <div>
          <EnvHead block={block} />
        </div>
      )}
      <Blocks
        blocks={inlineHead ? rest : block.children}
        imageFolder={imageFolder}
        qedLast={qed && lastIsP && rest.length > 0 ? qedMark : null}
      />
      {qed && !lastIsP && <div className={styles.qedLine}>{qedMark}</div>}
    </>
  );
}

// chứng minh: tự thêm ∎, có nút thu gọn
function ProofBlock({ block, imageFolder }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={clsx(styles.env, styles.proof)} id={block.id}>
      <button
        type="button"
        className={styles.proofToggle}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}>
        {open ? 'Thu gọn' : 'Xem chứng minh'}
      </button>
      {open ? (
        <EnvContent block={block} imageFolder={imageFolder} qed />
      ) : (
        <p>
          <EnvHead block={block} />
          <span className={styles.proofHidden}>(đã thu gọn)</span>
        </p>
      )}
    </div>
  );
}

function Blocks({ blocks, imageFolder, qedLast = null }) {
  return blocks.map((block, index) => {
    const isLast = index === blocks.length - 1;
    if (block.type === 'math') {
      return <Formula key={index} tex={block.tex} display className={styles.mathBlock} />;
    }
    if (block.type === 'image') {
      return <ArticleImage key={index} folder={imageFolder} name={block.name} caption={block.caption} />;
    }
    if (block.type === 'code') {
      // nội dung code hiện dạng chữ (react escape), kg chạy gì cả
      return (
        <div key={index} className={styles.codeBlock}>
          <CodeBlock language={block.lang || 'text'}>{block.code}</CodeBlock>
        </div>
      );
    }
    if (block.type === 'env') {
      if (block.kind === 'proof') return <ProofBlock key={index} block={block} imageFolder={imageFolder} />;
      return (
        <div
          key={index}
          id={block.id}
          className={clsx(styles.env, styles[`env_${block.kind}`], ITALIC_KINDS.includes(block.kind) && styles.envItalic)}>
          <EnvContent block={block} imageFolder={imageFolder} />
        </div>
      );
    }
    if (block.type === 'h2' || block.type === 'h3') {
      const Heading = block.type;
      return (
        <Heading key={index} id={block.id} className={styles.heading}>
          <MathText text={block.text} sidenotes={false} />
        </Heading>
      );
    }
    if (block.type === 'ul' || block.type === 'ol') {
      const List = block.type;
      return (
        <List key={index} start={block.type === 'ol' && block.start !== 1 ? block.start : undefined}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <MathText text={item} />
            </li>
          ))}
        </List>
      );
    }
    if (block.type === 'note') return null;
    return (
      <p key={index}>
        <MathText text={block.text} />
        {isLast && qedLast}
      </p>
    );
  });
}

// paragraphs, headings (## / ###), lists, katex, images ([hình ten.webp]), sidenotes ([^1]),
// code (```python), block định lý / chứng minh (::: theorem ... :::), tham chiếu chéo (@nhan)
// doc: parseArticleDocument(content) đã parse sẵn (ArticleView cần headings cho mục lục), kg có thì tự parse
export default function ArticleBody({ content, doc, imageFolder }) {
  const parsed = useMemo(() => doc || parseArticleDocument(content), [doc, content]);
  const context = useMemo(() => ({ notes: parsed.notes, refs: parsed.refs }), [parsed]);

  const bodyRef = useRef(null);

  // công thức trong dòng mà dài hơn cột chữ thì cho cuộn riêng nó, không để đẩy cả trang tràn ngang
  // chỉ đo lại khi bề rộng đổi, đo hết rồi mới gắn class để trình duyệt chỉ phải tính bố cục 1 lần
  useEffect(() => {
    const root = bodyRef.current;
    if (!root || typeof ResizeObserver !== 'function') return undefined;
    let width = 0;
    const observer = new ResizeObserver(() => {
      if (root.clientWidth === width) return;
      width = root.clientWidth;
      const formulas = [...root.querySelectorAll('.katex')].filter((el) => !el.closest('.katex-display'));
      const wide = formulas.map((el) => {
        const room = el.closest('p, li, div')?.clientWidth || width;
        return [...el.querySelectorAll('.katex-html > .base')].some((base) => base.offsetWidth > room);
      });
      formulas.forEach((el, i) => el.classList.toggle(styles.mathWide, wide[i]));
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [parsed]);

  return (
    <SidenoteContext.Provider value={context}>
      <div ref={bodyRef} className={styles.body}>
        <Blocks blocks={parsed.blocks} imageFolder={imageFolder} />
      </div>
    </SidenoteContext.Provider>
  );
}
