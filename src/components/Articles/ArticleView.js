import React, { useMemo, useRef } from 'react';
import clsx from 'clsx';
import { SHOW_VIEW_COUNT, formatCount, formatPostedAt, parseArticleDocument } from '../../lib/articleFormat';
import ArticleBody from './ArticleBody';
import ArticleToc from './ArticleToc';
import AuthorName from './AuthorName';
import DeclarationBox from './DeclarationBox';
import MathText, { SidenoteContext } from './MathText';
import TopicBadge from './TopicBadge';
import ReadingNotesLayer from '../ReadingNotes';
import styles from './styles.module.css';

// full article: topic, title, info bar, abstract, body
// variant 'card' (mặc định): khung gọn, dùng cho xem trước / duyệt bài
// variant 'reader': trang đọc bài, kg khung, mục lục bên trái, sidenote bên phải
// topicAside: thứ nằm bên phải tag chủ đề (vd nút thả sao), before / after: chèn trên / dưới bài (cột giữa)
// version / versionDate: bản đang xem ('1.1.0') + ngày đăng bản đó (trang đọc bài)
export default function ArticleView({
  article,
  topicAside = null,
  headerExtra = null,
  variant = 'card',
  before = null,
  after = null,
  version = null,
  versionDate = '',
}) {
  const posted = formatPostedAt(article.created_at);
  const doc = useMemo(() => parseArticleDocument(article.content), [article.content]);
  const abstract = String(article.abstract ?? '').trim();
  const reader = variant === 'reader';
  // chỉ hiện người đã nhận lời, danh sách công khai từ server vốn chỉ có người đã nhận
  const collaborators = (Array.isArray(article.collaborators) ? article.collaborators : []).filter(
    (item) => !item.status || item.status === 'accepted',
  );
  const hasToc = reader && doc.headings.length > 0;
  const notesContainerRef = useRef(null);
  // khai báo ở đầu bài cũng dùng được @nhan (vd "Chứng minh @karatsuba là của tác giả")
  const refsOnly = useMemo(() => ({ notes: {}, refs: doc.refs }), [doc]);

  const main = (
    <>
      {before}
      <header>
        <div className={styles.articleTopic}>
          <TopicBadge topic={article.topic} />
          {topicAside}
        </div>
        <h1 className={styles.articleTitle}>{article.title}</h1>

        <div className={styles.infoBar}>
          <span>
            Đăng bởi <AuthorName name={article.author_name} username={article.author_username} />
            {collaborators.map((item, index) => (
              <React.Fragment key={item.username}>
                {index === 0 ? ' cùng ' : ', '}
                <AuthorName name={item.name || item.username} username={item.username} />
              </React.Fragment>
            ))}
          </span>
          {version && (
            <span className={styles.infoVersion}>
              v{version}
              {versionDate && versionDate !== posted.date ? ` · cập nhật ${versionDate}` : ''}
            </span>
          )}
          {SHOW_VIEW_COUNT && (
            <span className={styles.infoViews}>
              Lượt xem: <strong>{formatCount(article.view_count)}</strong>
            </span>
          )}
          <time className={styles.infoTime} dateTime={posted.iso}>
            <strong>{posted.time} (GMT+7)</strong>
            {' · '}
            {posted.longDate}
          </time>
        </div>

        {headerExtra}

        {abstract && (
          <section className={styles.abstract} aria-label="Tóm tắt">
            <div className={styles.abstractLabel}>Tóm tắt</div>
            <p>
              <MathText text={abstract} sidenotes={false} />
            </p>
          </section>
        )}

        <SidenoteContext.Provider value={refsOnly}>
          <DeclarationBox article={article} />
        </SidenoteContext.Provider>
      </header>

      {hasToc && (
        <details className={styles.tocMobile}>
          <summary>Mục lục</summary>
          <ArticleToc headings={doc.headings} />
        </details>
      )}

      <div ref={reader ? notesContainerRef : undefined}>
        <ArticleBody doc={doc} imageFolder={`articles/${article.id}`} />
      </div>
      {reader && article.id && (
        <ReadingNotesLayer
          targetId={`article:${article.id}`}
          containerRef={notesContainerRef}
          contentKey={`${version || ''}:${article.content ? article.content.length : 0}`}
        />
      )}
      {after}
    </>
  );

  if (!reader) return <article className={styles.article}>{main}</article>;

  return (
    <div className={clsx(styles.reader, hasToc && styles.readerWithToc)}>
      {hasToc && (
        <aside className={styles.tocAside}>
          <ArticleToc headings={doc.headings} />
        </aside>
      )}
      <article className={styles.readerMain}>{main}</article>
    </div>
  );
}
