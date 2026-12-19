import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useHistory, useLocation } from '@docusaurus/router';
import { parseArticleId } from '../../lib/articleFormat';
import useMyProfile from '../../components/Profile/useMyProfile';
import ArticleEditor from '../../components/ArticleWorkflow/ArticleEditor';
import MyArticles from '../../components/ArticleWorkflow/MyArticles';
import useReviewer from '../../components/ArticleWorkflow/useReviewer';
import styles from '../../components/ArticleWorkflow/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
const PAGE_TITLE = 'Đăng bài viết';
const STEPS = [
  'Viết bài và bấm Lưu nháp bất cứ lúc nào.',
  'Xong thì bấm Gửi duyệt. Admin / Reviewer sẽ đọc bài của bạn.',
  'Bài được duyệt sẽ hiện trên mục Bài viết và tính vào đóng góp của bạn. Nếu cần sửa, bài được trả về kèm góp ý.',
];

// /articles/write            -> bài của tôi
// /articles/write?new=1      -> viết bài mới
// /articles/write?id=12      -> sửa bài 12 (nháp / bị trả về)
export default function WriteArticle() {
  const location = useLocation();
  const history = useHistory();
  const { ready, session, isReviewer } = useReviewer();
  const { profile, loading: profileLoading } = useMyProfile(session?.user?.id);

  const params = new URLSearchParams(location.search);
  const editId = parseArticleId(location.search);
  const isNew = params.get('new') === '1';
  const flash = location.state && typeof location.state.flash === 'string' ? location.state.flash : '';

  let body;
  if (!ready || (session && profileLoading)) {
    body = <div className={styles.notice}>Đang tải…</div>;
  } else if (!session) {
    body = (
      <div className={styles.notice}>
        <p>Bạn cần đăng nhập để viết bài.</p>
        <Link className="button button--primary" to="/login?next=/articles/write">
          Đăng nhập
        </Link>
      </div>
    );
  } else if (!profile?.username) {
    body = (
      <div className={styles.notice}>
        <p>Bạn cần đặt username ở trang cá nhân trước để bài viết hiện tên và tính vào đóng góp của bạn.</p>
        <Link className="button button--primary" to="/profile">
          Tới trang cá nhân
        </Link>
      </div>
    );
  } else if (editId || isNew) {
    body = (
      <ArticleEditor
        id={editId}
        isReviewer={isReviewer}
        authorName={profile.full_name || profile.username}
        onSaved={(newId) => history.replace(`/articles/write?id=${newId}`)}
        onSubmitted={() =>
          history.push({
            pathname: '/articles/write',
            search: '',
            state: { flash: 'Đã gửi duyệt. Bài sẽ hiện trên web sau khi được duyệt.' },
          })
        }
      />
    );
  } else {
    body = <MyArticles key={location.key} flash={flash} />;
  }

  return (
    <Layout title={PAGE_TITLE} description="Viết và gửi bài cho MathAlgo" wrapperClassName="ph-no-capture">
      <main className={styles.page}>
        <Link className={styles.back} to="/articles">
          ← Tất cả bài viết
        </Link>
        <header className={styles.header}>
          <h1 className={styles.title}>{editId ? 'Sửa bài viết' : isNew ? 'Viết bài mới' : PAGE_TITLE}</h1>
          {!editId && !isNew && (
            <ol className={styles.steps}>
              {STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
        </header>
        {body}
      </main>
    </Layout>
  );
}
