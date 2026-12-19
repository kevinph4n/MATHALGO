import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { checkIsEditor } from '../../lib/articleImageUpload';
import useAuthSession from '../../components/Auth/useAuthSession';
import ImageManager from '../../components/ArticleImages/ImageManager';
import styles from '../../components/Articles/styles.module.css';

// /articles/images: kho ảnh cho Articles / Competitions (chỉ tài khoản trong site_editors)
export default function ArticleImages() {
  const { session, ready } = useAuthSession();
  const userId = session?.user?.id || null;
  // status: 'loading' | 'editor' | 'denied'
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!ready) return undefined;
    if (!userId) {
      setStatus('denied');
      return undefined;
    }
    let active = true;
    setStatus('loading');
    checkIsEditor().then((ok) => {
      if (active) setStatus(ok ? 'editor' : 'denied');
    });
    return () => {
      active = false;
    };
  }, [ready, userId]);

  return (
    <Layout title="Kho ảnh bài viết" wrapperClassName="ph-no-capture">
      <main className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Kho ảnh bài viết</h1>
          <p className={styles.pageIntro}>
            Upload ảnh cho một Article hoặc Competition, rồi dán dòng <code>[hình ...]</code> vào content của bài.
          </p>
        </header>

        {!supabase && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {supabase && (!ready || status === 'loading') && <div className={styles.notice}>Đang kiểm tra quyền...</div>}

        {supabase && ready && !userId && (
          <div className={styles.notice}>
            Hãy <Link to="/login?next=/articles/images">đăng nhập</Link> bằng tài khoản được cấp quyền.
          </div>
        )}

        {supabase && ready && userId && status === 'denied' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Tài khoản này chưa có quyền upload ảnh. Nhờ admin thêm bạn vào bảng site_editors trên Supabase.
          </div>
        )}

        {supabase && status === 'editor' && <ImageManager />}
      </main>
    </Layout>
  );
}
