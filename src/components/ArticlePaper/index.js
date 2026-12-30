import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { articlePath, formatPostedAt, topicLabel } from '../../lib/articleFormat';
import { SITE_URL, buildCitations, versionDates } from '../../lib/articleMeta';
import { AI_USE_LABELS } from '../../lib/articleWorkflow';
import { articleImageUrl } from '../Articles/ArticleImage';
import MathText, { Formula, SidenoteContext } from '../Articles/MathText';
import { ANCHOR, cleanLine, paperDocument, paperFileName, sha256Of } from './paper';
import { printPaper } from './printPaper';
import styles from './styles.module.css';

// bản in kiểu paper của 1 bài viết, trình duyệt lưu nó thành PDF
// chữ trong bài đi qua đúng MathText và Formula của trang đọc, không ghép chuỗi HTML nào từ nội dung bài
const PAPER_ID = 'ma-paper';

// chuỗi cố định, không trộn dữ liệu bài viết vào đây
const PAGE_CSS = `
@page { size: A4; margin: 24mm 0 24mm; @top-left { content: ""; } @top-center { content: ""; } @top-right { content: ""; } @bottom-left { content: ""; } @bottom-right { content: ""; } @bottom-center { content: counter(page); font: 10pt "MathAlgo Paper", serif; color: #000; } }
@media print {
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; height: auto !important; overflow: visible !important; }
  body > *:not(#${PAPER_ID}) { display: none !important; }
}`;

const ITALIC_KINDS = ['theorem', 'lemma', 'corollary'];

function EnvHead({ block }) {
  return (
    <span className={block.kind === 'proof' ? styles.proofHead : styles.envHead}>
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

function Env({ block, folder }) {
  const [first, ...others] = block.children;
  const inline = first && first.type === 'p';
  return (
    <div id={block.id} className={clsx(styles.env, ITALIC_KINDS.includes(block.kind) && styles.envItalic)}>
      <p className={styles.flush}>
        <EnvHead block={block} />
        {inline && <MathText text={first.text} />}
      </p>
      <Blocks blocks={inline ? others : block.children} folder={folder} />
      {block.kind === 'proof' && <span className={styles.qed} role="img" aria-label="hết chứng minh" />}
    </div>
  );
}

function Figure({ block, folder }) {
  const url = articleImageUrl(folder, block.name);
  return (
    <figure className={styles.figure}>
      {url && <img src={url} alt={cleanLine(block.caption || block.name)} />}
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

function Blocks({ blocks, folder }) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case 'math':
        return <Formula key={i} tex={block.tex} display className={styles.math} />;
      case 'image':
        return <Figure key={i} block={block} folder={folder} />;
      case 'code':
        return (
          <pre key={i} className={styles.code}>
            <code>{block.code}</code>
          </pre>
        );
      case 'env':
        return <Env key={i} block={block} folder={folder} />;
      case 'h2':
      case 'h3': {
        const Heading = block.type;
        return (
          <Heading key={i} id={block.id} className={styles.heading}>
            {block.number && <span className={styles.headingNo}>{block.number}</span>}
            <MathText text={block.text} sidenotes={false} />
          </Heading>
        );
      }
      case 'ul':
      case 'ol': {
        const List = block.type;
        return (
          <List key={i} start={block.type === 'ol' && block.start !== 1 ? block.start : undefined}>
            {block.items.map((item, j) => (
              <li key={j}>
                <MathText text={item} />
              </li>
            ))}
          </List>
        );
      }
      case 'note':
        return null;
      default: {
        // đoạn ngay sau tiêu đề không thụt đầu dòng, giống LaTeX
        const before = blocks[i - 1];
        const indent = before && before.type === 'p';
        return (
          <p key={i} className={indent ? undefined : styles.flush}>
            <MathText text={block.text} />
          </p>
        );
      }
    }
  });
}

function Declaration({ article }) {
  const contribution = String(article.contribution ?? '').trim();
  const aiUse = String(article.ai_use ?? '').trim();
  const aiDetail = String(article.ai_detail ?? '').trim();
  const tools = String(article.tools_detail ?? '').trim();
  if (!contribution && !aiUse) return null;
  return (
    <section className={styles.backMatter}>
      <h2 className={styles.heading}>Khai báo của tác giả</h2>
      {contribution && (
        <p className={styles.flush}>
          <strong>Đóng góp.</strong> <MathText text={contribution} sidenotes={false} />
        </p>
      )}
      {aiUse && (
        <p className={styles.flush}>
          <strong>Dùng AI.</strong> {AI_USE_LABELS[aiUse] || aiUse}
          {aiUse !== 'none' && aiDetail && (
            <>
              . <MathText text={aiDetail} sidenotes={false} />
            </>
          )}
        </p>
      )}
      {tools && (
        <p className={styles.flush}>
          <strong>Công cụ.</strong> <MathText text={tools} sidenotes={false} />
        </p>
      )}
    </section>
  );
}

// run tăng mỗi lần bấm nút, onDone(ok) gọi khi hộp thoại in đã mở (ok = false nghĩa là trình duyệt không in được)
export default function ArticlePaper({ article, info, version, run, onDone }) {
  const rootRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const doc = useMemo(() => paperDocument(article.content), [article.content]);
  const context = useMemo(() => ({ notes: doc.notes, refs: doc.refs, paper: true }), [doc]);
  const refsOnly = useMemo(() => ({ notes: {}, refs: doc.refs, paper: true }), [doc]);

  const latest = (info && info.latest) || '';
  const url = SITE_URL + articlePath(article.id, version || '');
  const { current } = versionDates(info, version, article.created_at);
  const posted = formatPostedAt(current);
  const sha256 = sha256Of(info, version);
  const title = cleanLine(article.title);
  const authors = [
    article.author_name,
    ...(Array.isArray(article.collaborators) ? article.collaborators : [])
      .filter((item) => !item.status || item.status === 'accepted')
      .map((item) => item.name || item.username),
  ]
    .map(cleanLine)
    .filter(Boolean);
  const topic = cleanLine(topicLabel(article.topic));
  const abstract = String(article.abstract ?? '').trim();
  const notes = Object.values(doc.notes).sort((a, b) => a.num - b.num);
  const fileName = paperFileName(article.id, version, title);

  useEffect(() => {
    const abort = new AbortController();
    printPaper({ root: rootRef.current, fileName, signal: abort.signal }).then((ok) => {
      if (!abort.signal.aborted) doneRef.current(ok);
    });
    return () => abort.abort();
  }, [run, fileName]);

  return createPortal(
    <div id={PAPER_ID} ref={rootRef} className={styles.paper} lang="vi" aria-hidden="true">
      <style>{PAGE_CSS}</style>

      <div className={styles.stamp}>
        MathAlgo:{article.id}
        {version ? `v${version}` : ''}
        {topic ? `  [${topic}]` : ''}  {posted.longDate}
      </div>

      <header className={styles.head}>
        <h1>{title}</h1>
        <div className={styles.authors}>
          {authors.map((name, i) => (
            <span key={i}>{name}</span>
          ))}
        </div>
        <div className={styles.date}>{posted.longDate}</div>
        {version && latest && version !== latest && (
          <div className={styles.outdated}>
            Đây là bản v{version}. Bài đã có bản mới hơn, v{latest}.
          </div>
        )}
      </header>

      <SidenoteContext.Provider value={refsOnly}>
        {abstract && (
          <section className={styles.abstract}>
            <div className={styles.abstractLabel}>Tóm tắt</div>
            {abstract.split(/\n\s*\n/).map((text, i) => (
              <p key={i}>
                <MathText text={text} sidenotes={false} />
              </p>
            ))}
          </section>
        )}
      </SidenoteContext.Provider>

      <SidenoteContext.Provider value={context}>
        <Blocks blocks={doc.blocks} folder={`articles/${article.id}`} />

        {notes.length > 0 && (
          <section className={styles.backMatter}>
            <h2 className={styles.heading}>Chú thích</h2>
            <ol className={styles.notes}>
              {notes.map((note) => (
                <li key={note.num} id={`${ANCHOR}note-${note.num}`}>
                  <MathText text={note.text} sidenotes={false} />
                </li>
              ))}
            </ol>
          </section>
        )}
      </SidenoteContext.Provider>

      <SidenoteContext.Provider value={refsOnly}>
        <Declaration article={article} />
      </SidenoteContext.Provider>

      <section className={styles.backMatter}>
        <h2 className={styles.heading}>Trích dẫn bài này</h2>
        <p className={clsx(styles.flush, styles.ragged)}>{cleanLine(buildCitations({ article, info, version, url }).text)}</p>
        {sha256 && (
          <p className={clsx(styles.flush, styles.ragged, styles.hash)}>
            SHA-256 của bản này: <code>{sha256}</code>
          </p>
        )}
      </section>
    </div>,
    document.body,
  );
}
