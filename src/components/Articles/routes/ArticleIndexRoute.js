import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { supabase } from '../../../supabaseClient';
import { collectTopics, filterByTopic } from '../../../lib/articleFormat';
import { withDevDetail } from '../../../lib/devError';
import { attachAuthorUsernames } from '../../../lib/articleAuthors';
import ArticleList from '../ArticleList';
import TopicFilter from '../TopicFilter';
import ReviewerArticleLinks from '../../ArticleWorkflow/ReviewerArticleLinks';
import StarredLink from '../StarredLink';
import styles from '../styles.module.css';

const MAX_ARTICLES = 100;

// ghim trước, mới nhất trước (giống câu query bên dưới)
function sortForIndex(articles) {
  return [...articles]
    .sort((a, b) => Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned)) || String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, MAX_ARTICLES);
}

// /articles (route do plugins/articles-static thêm; trước đây là src/pages/articles/index.js)
// list = danh sách lúc build -> HTML có sẵn link tới từng bài (Google lần ra được kg cần JS)
// mở trang: tải lại từ Supabase (bài mới đăng, lượt xem). Lỗi mà đã có danh sách lúc build thì giữ.
// khung bài viết gợi ý cho người viết, hiện ngay dưới phần giới thiệu
const ARTICLE_OUTLINE = [
  { title: 'Tóm tắt', text: 'Vài câu nói bài giải quyết vấn đề gì và kết quả chính là gì, để người đọc biết có nên đọc tiếp.' },
  {
    title: 'Đóng góp và động lực',
    text: 'Vì sao vấn đề này đáng quan tâm, và bài thêm được gì so với những gì đã có, ví dụ một cách nhìn mới hay một chứng minh khác.',
  },
  { title: 'Nội dung', text: 'Phần chính gồm định nghĩa, định lý, chứng minh, ví dụ, code, đi từ nền tảng lên nâng cao.' },
  { title: 'Ứng dụng', text: 'Kiến thức này được dùng ở đâu, trong bài toán hay hệ thống thật nào.' },
  {
    title: 'Câu hỏi mở',
    text: 'Những câu hỏi bài chưa trả lời, để người khác đọc xong viết tiếp. Bài viết tiếp thì trích dẫn lại bài này.',
  },
];

export default function ArticleIndexRoute({ list }) {
  const built = list && list.source !== 'none' ? sortForIndex(list.articles || []) : null;

  // status: 'loading' | 'ready' | 'error' | 'unconfigured'
  const [state, setState] = useState(() =>
    built ? { status: 'ready', articles: built, errorText: '' } : { status: 'loading', articles: [], errorText: '' },
  );
  const [topic, setTopic] = useState('');
  const hasBuilt = Boolean(built);

  useEffect(() => {
    if (!supabase) {
      if (!hasBuilt) setState({ status: 'unconfigured', articles: [], errorText: '' });
      return undefined;
    }

    let active = true;

    (async () => {
      // pinned first, then newest
      const { data, error } = await supabase
        .from('articles')
        .select('id, title, author_name, topic, is_pinned, view_count, abstract, created_at')
        .eq('status', 'published')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(MAX_ARTICLES);

      const articles = error ? [] : await attachAuthorUsernames(data || []);

      if (!active) return;
      if (error) {
        if (hasBuilt) return;
        setState({
          status: 'error',
          articles: [],
          errorText: withDevDetail('Không tải được danh sách bài viết. Bạn thử lại sau nha.', error),
        });
      } else {
        setState({ status: 'ready', articles, errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, [hasBuilt]);

  const topics = useMemo(() => collectTopics(state.articles), [state.articles]);
  const visible = useMemo(() => filterByTopic(state.articles, topic), [state.articles, topic]);

  return (
    <Layout title="Bài viết" description="Thông báo và bài viết chuyên ngành của MathAlgo">
      <main className={styles.page}>
        <header className={clsx(styles.pageHeader, styles.pageHeaderRow)}>
          <div>
            <h1 className={styles.pageTitle}>Bài viết</h1>
            <div className={styles.pageIntro}>
              <p>
                Có thể bạn chưa biết: Jeremy Kun viết blog{' '}
                <a href="https://www.jeremykun.com/" target="_blank" rel="noopener noreferrer">
                  Math ∩ Programming
                </a>{' '}
                và xây dựng uy tín học thuật từ chính những bài viết ở đó. Terence Tao cũng duy trì{' '}
                <a href="https://terrytao.wordpress.com/" target="_blank" rel="noopener noreferrer">
                  blog toán học cá nhân
                </a>{' '}
                suốt nhiều năm. Viết blog học thuật cho thấy người viết có tư duy chặt chẽ, tự đọc hiểu được paper
                gốc và truyền tải kiến thức khoa học một cách rõ ràng.
              </p>
              <p>
                MathAlgo mong muốn tạo ra một môi trường viết chuyên nghiệp và chủ động cho các thành viên, nơi
                khơi dậy những bước đầu tiên trên con đường nghiên cứu.
              </p>
            </div>
            <section className={styles.outline} aria-labelledby="article-outline-title">
              <h2 id="article-outline-title" className={styles.outlineTitle}>
                Khung bài viết (tham khảo)
              </h2>
              <ol className={styles.outlineList}>
                {ARTICLE_OUTLINE.map((part) => (
                  <li key={part.title}>
                    <strong>{part.title}</strong>
                    <span>{part.text}</span>
                  </li>
                ))}
              </ol>
              <p className={styles.outlineNote}>Khung chỉ để tham khảo, bài của bạn không cần theo đúng từng mục.</p>
            </section>
          </div>
          <div className={styles.headerActions}>
            {/* "Đã xoá": chỉ admin / reviewer thấy */}
            <ReviewerArticleLinks />
            <StarredLink />
            <Link className="button button--primary" to="/articles/write">
              Đăng bài viết
            </Link>
          </div>
        </header>

        {state.status === 'loading' && <div className={styles.notice}>Đang tải bài viết...</div>}

        {state.status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {state.errorText}
          </div>
        )}

        {state.status === 'ready' && state.articles.length === 0 && (
          <div className={styles.notice}>Chưa có bài viết nào.</div>
        )}

        {state.status === 'ready' && state.articles.length > 0 && (
          <>
            <div className={styles.toolbar}>
              <span className={styles.count}>{visible.length} bài viết</span>
              <TopicFilter topics={topics} value={topic} onChange={setTopic} />
            </div>

            {visible.length > 0 ? (
              <ArticleList articles={visible} />
            ) : (
              <div className={styles.notice}>Chủ đề này chưa có bài viết.</div>
            )}
          </>
        )}

        <p className={styles.archiveLink}>
          <Link to="/articles/archive">Lưu trữ: tất cả bài viết theo tháng →</Link>
        </p>
      </main>
    </Layout>
  );
}
