import React, { useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useHistory, useLocation } from '@docusaurus/router';
import AuthForm from '../components/Auth/AuthForm';
import useAuthSession from '../components/Auth/useAuthSession';
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { safeRedirectPath } from '../lib/authValidation';
import styles from '../components/Auth/styles.module.css';

export default function Login() {
  const { session, ready } = useAuthSession();
  const history = useHistory();
  const location = useLocation();

  // ?next=/profile: same-site relative paths only (no open redirect)
  const next = safeRedirectPath(new URLSearchParams(location.search).get('next'), '/');

  useEffect(() => {
    if (ready && session) history.replace(next);
  }, [ready, session, history, next]);

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut({ scope: 'local' });
  };

  return (
    <Layout title="Đăng nhập">
      <main className={styles.page}>
        <div className={styles.pageCard}>
          {!isSupabaseConfigured ? (
            <p className={styles.centered}>
              Sign-in is not configured (missing Supabase environment variables).
            </p>
          ) : !ready ? (
            <p className={styles.centered}>Loading...</p>
          ) : session ? (
            <div className={styles.centered}>
              <h2>Bạn đã đăng nhập</h2>
              <p>
                <strong>{session.user.email}</strong>
              </p>
              <p>
                <Link to="/profile">Sửa trang cá nhân</Link>
              </p>
              <button type="button" className="button button--secondary" onClick={handleSignOut}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <AuthForm initialMode="signin" onSuccess={() => history.replace(next)} />
          )}
        </div>
      </main>
    </Layout>
  );
}
