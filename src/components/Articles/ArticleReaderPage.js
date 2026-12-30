import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { plainText } from '../../lib/articleMeta';
import { withDevDetail } from '../../lib/devError';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import ArticleView from './ArticleView';
import ArticleHead from './ArticleHead';
import StatusBadge from '../ArticleWorkflow/StatusBadge';
import AdminDeleteArticle from '../ArticleWorkflow/AdminDeleteArticle';
import StarButton from './StarButton';
import { ArticleEngageBar, CommentDrawer, useArticleEngagement } from './ArticleEngagement';
import CiteBox from './CiteBox';
import ArticlePaper from '../ArticlePaper';
import VersionHistory, { VersionBanner } from './VersionHistory';
import styles from './styles.module.css';

const EMPTY_STATE = { status: 'loading', article: null, info: null, viewing: null, wanted: '', errorText: '' };

// Trang đọc 1 bài. Dùng ở 3 chỗ:
//   - trang tĩnh /articles/12 (routes/ArticleStaticRoute): `initial` = dữ liệu lúc build -> HTML có sẵn nội dung
//   - bài chưa có trang tĩnh (src/theme/NotFound): kg có `initial`, tải bằng JS
//   - link cũ /articles/read?id=12 (src/pages/articles/read.js)
// Cả 3 trường hợp đều tải lại bài khi mở trang: bài vừa sửa / vừa rút thì người đọc thấy ngay,
// kg phải chờ build lại. Tải lỗi mà đã có `initial` thì giữ nguyên bản lúc build.
export default function ArticleReaderPage({ id, version = '', initial = null }) {
  const location = useLocation();

  // status: 'loading' | 'ready' | 'retracted' | 'noversion' | 'notfound' | 'error' | 'unconfigured'
  // info: get_article_versions (danh sách phiên bản, đã rút chưa), viewing: số bản đang xem
  const [state, setState] = useState(() =>
    initial
      ? { ...EMPTY_STATE, status: 'ready', article: initial.article, info: initial.info, viewing: initial.viewing }
      : EMPTY_STATE,
  );
  const articleId = state.article ? state.article.id : null;
  const countedRef = useRef(null);
  const hasInitial = Boolean(initial);

  // 1) load article
  useEffect(() => {
    const wanted = version || '';

    if (!id) {
      setState({ ...EMPTY_STATE, status: 'notfound' });
      return undefined;
    }
    if (!supabase) {
      if (!hasInitial) setState({ ...EMPTY_STATE, status: 'unconfigured' });
      return undefined;
    }

    let active = true;
    if (!hasInitial) setState(EMPTY_STATE);

    (async () => {
      const [rowRes, infoRes] = await Promise.all([
        supabase
          .from('articles')
          .select(
            'id, title, author_name, topic, is_pinned, view_count, abstract, content, created_at, status, ai_use, ai_detail, tools_detail, contribution',
          )
          .eq('id', id)
          .maybeSingle(),
        supabase.rpc('get_article_versions', { p_article_id: Number(id) }),
      ]);
      if (!active) return;
      const { data, error } = rowRes;
      const info = infoRes.error ? null : infoRes.data;

      if (error || infoRes.error) {
        if (hasInitial) return; // mạng / Supabase lỗi: giữ bản lúc build
        setState({
          ...EMPTY_STATE,
          status: 'error',
          errorText: withDevDetail('Không tải được bài viết này. Bạn thử lại sau nha.', error || infoRes.error),
        });
        return;
      }
      // bài đã rút: chỉ còn thông báo + danh sách phiên bản
      if ((info && info.retracted) || (data && data.status === 'retracted')) {
        setState({ ...EMPTY_STATE, status: 'retracted', info, article: data || { id, title: info && info.title } });
        return;
      }
      if (!data) {
        setState({ ...EMPTY_STATE, status: 'notfound' });
        return;
      }

      let [article] = await attachAuthorUsernames([data]);
      let viewing = info ? info.latest : null;

      // xem 1 bản cũ: lấy nội dung bản đó (bất biến), giữ thông tin chung của bài (tác giả, ngày đăng đầu)
      if (wanted && info && wanted !== info.latest) {
        const { data: old, error: oldError } = await supabase.rpc('get_article_version', {
          p_article_id: Number(id),
          p_version: wanted,
        });
        if (!active) return;
        if (oldError && hasInitial) return;
        if (!old) {
          setState({ ...EMPTY_STATE, status: 'noversion', info, article, wanted });
          return;
        }
        article = {
          ...article,
          title: old.title,
          topic: old.topic,
          author_name: old.author_name,
          abstract: old.abstract,
          content: old.content,
          ai_use: old.ai_use,
          ai_detail: old.ai_detail,
          tools_detail: old.tools_detail,
          contribution: old.contribution,
        };
        viewing = wanted;
      }

      if (!active) return;
      setState({ ...EMPTY_STATE, status: 'ready', article, info, viewing });
    })();

    return () => {
      active = false;
    };
  }, [id, version, hasInitial]);

  // 2) view count: +1 on every open (ref: no double count in strict mode)
  useEffect(() => {
    if (!supabase || articleId === null) return;
    const key = `${location.key}:${articleId}`;
    if (countedRef.current === key) return;
    countedRef.current = key;

    (async () => {
      const { data, error } = await supabase.rpc('record_article_view', {
        p_article_id: articleId,
      });
      if (error || typeof data !== 'number') return;
      setState((current) =>
        current.article && current.article.id === articleId
          ? { ...current, article: { ...current.article, view_count: data } }
          : current,
      );
    })();
  }, [location.key, articleId]);

  const { status, article, errorText, info, viewing } = state;
  const versions = info ? info.versions : [];
  const latest = info ? info.latest : null;
  const viewingRow = versions.find((v) => v.version === viewing);
  const isLatest = !viewing || viewing === latest;
  // bài chưa đăng (người viết / ban duyệt đang xem): kg cho Google index
  const isPublic = Boolean(article) && (!article.status || article.status === 'published');
  const [commentsOpen, setCommentsOpen] = useState(false);
  const engagement = useArticleEngagement(article?.id, status === 'ready' && isPublic);
  // run = 0: chưa ai bấm nút PDF nên chưa dựng bản in
  const [pdf, setPdf] = useState({ run: 0, busy: false, failed: false });
  const exportPdf = () => setPdf((cur) => (cur.busy ? cur : { run: cur.run + 1, busy: true, failed: false }));
  const onPdfDone = (ok) => setPdf((cur) => ({ ...cur, busy: false, failed: !ok }));
  const hashMatch = /^#comment-(\d+)$/.exec(location.hash || '');
  const highlightCommentId = hashMatch ? Number(hashMatch[1]) : null;

  useEffect(() => {
    const wantComments = new URLSearchParams(location.search || '').get('comments') === '1' || Boolean(highlightCommentId);
    setCommentsOpen(wantComments);
  }, [id, version, location.search, highlightCommentId]);

  const backLink = (
    <Link className={styles.back} to="/articles">
      ← Tất cả bài viết
    </Link>
  );

  return (
    <Layout
      title={article && article.title ? article.title : 'Bài viết'}
      description={status === 'ready' && article ? plainText(article.abstract) || undefined : undefined}>
      {status === 'ready' && isPublic && <ArticleHead article={article} info={info} version={version} />}
      {status === 'ready' && !isPublic && (
        <Head>
          <meta name="robots" content="noindex" />
        </Head>
      )}
      <main className={status === 'ready' ? styles.readerPage : styles.page}>
        {status !== 'ready' && backLink}

        {status === 'loading' && <div className={styles.notice}>Đang tải bài viết...</div>}

        {status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {errorText}
          </div>
        )}

        {status === 'notfound' && <div className={styles.notice}>Không tìm thấy bài viết.</div>}

        {status === 'noversion' && (
          <div className={styles.notice}>
            Bài này không có phiên bản v{state.wanted}.{' '}
            <Link to={articlePath(article.id)}>Đọc bản mới nhất{latest ? ` v${latest}` : ''}</Link>
          </div>
        )}

        {status === 'retracted' && article && (
          <div className={styles.retracted} role="note">
            <StatusBadge status="retracted" />
            <h1>{(info && info.title) || article.title}</h1>
            <p>
              Bài này đã bị rút
              {info && info.retracted_at ? ` ngày ${formatPostedAt(info.retracted_at).date}` : ''}. Nội dung không còn
              hiển thị trên MathAlgo.
            </p>
            {info && info.retracted_reason && (
              <p>
                <strong>Lý do:</strong> {info.retracted_reason}
              </p>
            )}
            <VersionHistory articleId={article.id} versions={versions} viewing={null} latest={latest} links={false} />
          </div>
        )}

        {/* trang đọc: mục lục trái, bài giữa, sidenote phải; thả sao cạnh tag chủ đề */}
        {status === 'ready' && article && (
          <>
            <ArticleView
              article={article}
              variant="reader"
              version={viewing}
              versionDate={viewingRow ? formatPostedAt(viewingRow.published_at).date : ''}
              topicAside={isLatest ? <StarButton articleId={article.id} /> : null}
              headerExtra={
                isPublic ? (
                  <ArticleEngageBar
                    compact
                    articleId={article.id}
                    title={article.title}
                    version={viewing}
                    engagement={engagement}
                    onOpenComments={() => setCommentsOpen(true)}
                    onPdf={exportPdf}
                    pdfBusy={pdf.busy}
                  />
                ) : null
              }
              before={
                <>
                  {backLink}
                  <VersionBanner articleId={article.id} viewing={viewing} latest={latest} versions={versions} />
                  {article.status && article.status !== 'published' && (
                    // bài chưa đăng: chỉ người viết + admin / reviewer mở được
                    <div className={styles.unpublished}>
                      <StatusBadge status={article.status} /> Bài này chưa được đăng, chỉ bạn và ban duyệt xem được.{' '}
                      <Link to="/articles/write">Bài viết của tôi</Link>
                    </div>
                  )}
                </>
              }
              after={
                <>
                  {isPublic && (
                    <ArticleEngageBar
                      articleId={article.id}
                      title={article.title}
                      version={viewing}
                      engagement={engagement}
                      onOpenComments={() => setCommentsOpen(true)}
                      onPdf={exportPdf}
                      pdfBusy={pdf.busy}
                    />
                  )}
                  {isPublic && <CiteBox article={article} info={info} version={viewing} />}
                  <VersionHistory articleId={article.id} versions={versions} viewing={viewing} latest={latest} />
                  {/* chỉ admin / reviewer thấy: xoá (bài chưa đăng) / rút bài (bài đã đăng) */}
                  <AdminDeleteArticle id={article.id} title={article.title} status={article.status} />
                </>
              }
            />
            {isPublic && pdf.run > 0 && (
              <ArticlePaper article={article} info={info} version={viewing} run={pdf.run} onDone={onPdfDone} />
            )}
            {pdf.failed && (
              <div role="alert" className={styles.pdfError}>
                Trình duyệt này không lưu PDF được. Bạn mở bài bằng Chrome hoặc Safari rồi bấm lại nút PDF nha.
                <button type="button" onClick={() => setPdf((cur) => ({ ...cur, failed: false }))}>
                  Đóng
                </button>
              </div>
            )}
            {isPublic && (
              <CommentDrawer
                open={commentsOpen}
                onClose={() => setCommentsOpen(false)}
                articleId={article.id}
                version={viewing}
                engagement={engagement}
                highlightCommentId={highlightCommentId}
              />
            )}
          </>
        )}
      </main>
    </Layout>
  );
}
