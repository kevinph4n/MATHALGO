import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import { parseArticleId } from '../../lib/articleFormat';
import DeletedArticles from '../../components/ArticleWorkflow/DeletedArticles';
import DeletedArticleView from '../../components/ArticleWorkflow/DeletedArticleView';
import useReviewer from '../../components/ArticleWorkflow/useReviewer';
import styles from '../../components/ArticleWorkflow/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Bài đã xoá';
const INTRO = 'Bài bị xoá vẫn được giữ ở đây. Mở bài để đọc lại hoặc khôi phục.';

// /articles/deleted        -> danh sách
// /articles/deleted?id=3   -> đọc lại + khôi phục
// chỉ admin / reviewer (database tự chặn người khác)
export default function DeletedArticlesPage() {
  const location = useLocation();
  const { ready, session, isReviewer } = useReviewer();
  const id = parseArticleId(location.search);

  let body;
  if (!ready) {
    body = <div className={styles.notice}>Đang tải…</div>;
  } else if (!session) {
    body = (
      <div className={styles.notice}>
        <p>Bạn cần đăng nhập.</p>
        <Link className="button button--primary" to="/login?next=/articles/deleted">
          Đăng nhập
        </Link>
      </div>
    );
  } else if (!isReviewer) {
    body = <div className={styles.notice}>Trang này chỉ dành cho Admin và Reviewer.</div>;
  } else if (id) {
    body = <DeletedArticleView key={id} id={id} />;
  } else {
    body = <DeletedArticles key={location.key} />;
  }

  return (
    <Layout title={PAGE_TITLE} wrapperClassName="ph-no-capture">
      <main className={id ? styles.pageWide : styles.page}>
        <Link className={styles.back} to="/articles">
          ← Tất cả bài viết
        </Link>
        <header className={styles.header}>
          <h1 className={styles.title}>{PAGE_TITLE}</h1>
          {!id && <p className={styles.intro}>{INTRO}</p>}
        </header>
        {body}
      </main>
    </Layout>
  );
}
