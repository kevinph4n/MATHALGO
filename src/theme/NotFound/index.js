import React, { useEffect, useLayoutEffect, useState } from 'react';
import NotFound from '@theme-original/NotFound';
import Layout from '@theme/Layout';
import { useLocation } from '@docusaurus/router';
import PublicProfile from '@site/src/components/Profile/PublicProfile';
import ContributionTree from '@site/src/components/ContributionTree/ContributionTree';
import styles from '@site/src/components/Profile/styles.module.css';
import { usernameFromPath } from '@site/src/lib/username';
import { parseArticleLocation } from '@site/src/lib/articleFormat';
import ArticleReaderPage from '@site/src/components/Articles/ArticleReaderPage';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// profile route: mathalgo.com/<username> (any unknown one-segment path)
export default function NotFoundWrapper(props) {
  const { pathname, search } = useLocation();
  const [mounted, setMounted] = useState(false);

  // first render matches the static 404.html, then switch before paint (no hydration mismatch)
  useIsomorphicLayoutEffect(() => {
    setMounted(true);
    document.documentElement.classList.remove('route-pending');
  }, []);

  const username = mounted ? usernameFromPath(pathname) : null;
  // bài chưa có trang tĩnh (đăng sau lần build gần nhất / nháp / đã rút): /articles/12, /articles/12/v/1.0.0
  // (vercel.json chuyển các đường dẫn này về 404.html với mã 200, xem notes/ARTICLES_STATIC.md)
  const articleLoc = mounted ? parseArticleLocation(pathname, '') : { id: null };

  // hồ sơ dựng trên trang 404 tĩnh: đặt lại tiêu đề tab (kg thì tab ghi "Không tìm thấy trang")
  const view = new URLSearchParams(search).get('view');
  useEffect(() => {
    if (!username) return;
    document.title = `${view === 'tree' ? 'Cây đóng góp · ' : ''}@${username} | MathAlgo`;
  }, [username, view]);

  if (articleLoc.id) {
    return <ArticleReaderPage key={`${articleLoc.id}@${articleLoc.version}`} id={articleLoc.id} version={articleLoc.version} />;
  }

  if (!username) return <NotFound {...props} />;

  // mathalgo.com/<username>?view=tree -> cây đóng góp
  if (new URLSearchParams(search).get('view') === 'tree') {
    return (
      <Layout title={`Cây đóng góp · @${username}`} description={`Cây đóng góp của ${username} trên MathAlgo`}>
        <main className={styles.page}>
          <ContributionTree username={username} />
        </main>
      </Layout>
    );
  }

  return (
    <Layout title={`@${username}`} description={`${username} trên MathAlgo`}>
      <main className={styles.page}>
        <PublicProfile username={username} />
      </main>
    </Layout>
  );
}
