import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { withDevDetail } from '../../lib/devError';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import ArticleList from '../../components/Articles/ArticleList';
import useAuthSession from '../../components/Auth/useAuthSession';
import styles from '../../components/Articles/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Bài đã thả sao';
const INTRO = 'Những bài bạn đã thả sao, mới nhất nằm trên. Bỏ sao ở cuối mỗi bài.';

// /articles/starred: bài mình đã thả sao (chỉ mình thấy)
export default function StarredArticles() {
  const { session, ready } = useAuthSession();
  // status: 'loading' | 'ready' | 'error'
  const [state, setState] = useState({ status: 'loading', articles: [], errorText: '' });

  useEffect(() => {
    if (!ready || !session || !supabase) return undefined;
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('my_starred_articles');
      const articles = error ? [] : await attachAuthorUsernames(Array.isArray(data) ? data : []);
      if (!active) return;
      if (error) {
        setState({
          status: 'error',
          articles: [],
          errorText: withDevDetail('Không tải được bài đã thả sao. Bạn thử lại sau nha.', error),
        });
      } else {
        setState({ status: 'ready', articles, errorText: '' });
      }
    })();
    return () => {
      active = false;
    };
  }, [ready, session]);

  let body;
  if (!ready) {
    body = <div className={styles.notice}>Đang tải…</div>;
  } else if (!session) {
    body = (
      <div className={styles.notice}>
        <p>Bạn cần đăng nhập để xem bài đã thả sao.</p>
        <Link className="button button--primary" to="/login?next=/articles/starred">
          Đăng nhập
        </Link>
      </div>
    );
  } else if (state.status === 'loading') {
    body = <div className={styles.notice}>Đang tải…</div>;
  } else if (state.status === 'error') {
    body = (
      <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
        {state.errorText}
      </div>
    );
  } else if (state.articles.length === 0) {
    body = (
      <div className={styles.notice}>
        Bạn chưa thả sao bài nào. Gặp bài hay thì bấm "Thả sao" cạnh chủ đề bài viết nha. <Link to="/articles">Xem bài viết</Link>
      </div>
    );
  } else {
    body = <ArticleList articles={state.articles} />;
  }

  return (
    <Layout title={PAGE_TITLE}>
      <main className={styles.page}>
        <Link className={styles.back} to="/articles">
          ← Tất cả bài viết
        </Link>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{PAGE_TITLE}</h1>
          <p className={styles.pageIntro}>{INTRO}</p>
        </header>
        {body}
      </main>
    </Layout>
  );
}
