import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useHistory, useLocation } from '@docusaurus/router';
import { parseArticleId } from '../../lib/articleFormat';
import ReviewPanel from '../../components/ArticleWorkflow/ReviewPanel';
import ReviewQueue from '../../components/ArticleWorkflow/ReviewQueue';
import useReviewer from '../../components/ArticleWorkflow/useReviewer';
import styles from '../../components/ArticleWorkflow/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Duyệt bài viết';
const INTRO = 'Bài gửi trước nằm trên. Duyệt thì bài lên web ngay, trả về thì người viết nhận được góp ý để sửa.';

// /articles/review        -> hàng chờ
// /articles/review?id=12  -> đọc + duyệt bài 12
// chỉ admin / reviewer (supabase/roles.sql), database tự chặn người khác
export default function ReviewArticles() {
  const location = useLocation();
  const history = useHistory();
  const { ready, session, isReviewer } = useReviewer();
  const id = parseArticleId(location.search);
  const flash = location.state && typeof location.state.flash === 'string' ? location.state.flash : '';

  let body;
  if (!ready) {
    body = <div className={styles.notice}>Đang tải…</div>;
  } else if (!session) {
    body = (
      <div className={styles.notice}>
        <p>Bạn cần đăng nhập.</p>
        <Link className="button button--primary" to="/login?next=/articles/review">
          Đăng nhập
        </Link>
      </div>
    );
  } else if (!isReviewer) {
    body = <div className={styles.notice}>Trang này chỉ dành cho Admin và Reviewer.</div>;
  } else if (id) {
    body = (
      <ReviewPanel
        key={id}
        id={id}
        onDone={(text) => history.push({ pathname: '/articles/review', search: '', state: { flash: text } })}
      />
    );
  } else {
    body = <ReviewQueue key={location.key} flash={flash} />;
  }

  return (
    <Layout title={PAGE_TITLE} wrapperClassName="ph-no-capture">
      <main className={id ? styles.pageWide : styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>{PAGE_TITLE}</h1>
          {!id && <p className={styles.intro}>{INTRO}</p>}
        </header>
        {body}
      </main>
    </Layout>
  );
}
