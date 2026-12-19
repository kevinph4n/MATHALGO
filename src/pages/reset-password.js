import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useHistory } from '@docusaurus/router';
import { supabase } from '../supabaseClient';
import { PASSWORD_MAX_BYTES, validatePassword } from '../lib/authValidation';
import styles from '../components/Auth/styles.module.css';

// localhost only: append raw supabase error
function withDevDetail(text, error) {
  if (process.env.NODE_ENV === 'production' || !error) return text;
  return `${text} [DEV: ${error.status ?? ''} ${error.code ?? ''} – ${error.message ?? ''}]`;
}

function describeUpdateError(error) {
  const code = error?.code || '';
  if (code === 'same_password') return 'Mật khẩu mới phải khác mật khẩu cũ.';
  if (code === 'weak_password') return 'Mật khẩu yếu quá. Dùng mật khẩu dài hơn, khó đoán hơn nha.';
  if (error?.status === 429) return 'Thử quá nhiều lần rồi. Bạn đợi vài phút rồi thử lại nha.';
  if (code === 'session_not_found' || code === 'session_expired' || error?.status === 401) {
    return 'Link này hết hạn rồi. Bạn yêu cầu link đặt lại mật khẩu mới nha.';
  }
  return 'Chưa đổi được mật khẩu. Bạn thử lại nha.';
}

// reset password page: token_hash or pkce code
export default function ResetPassword() {
  const history = useHistory();

  // 'checking' | 'ready' | 'invalid' | 'done'
  const [status, setStatus] = useState('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', text }
  const startedRef = useRef(false); // the one-time token must only be used once

  useEffect(() => {
    // guard: strictmode double run, token used once
    if (startedRef.current) return;
    startedRef.current = true;
    if (!supabase) {
      setStatus('invalid');
      return;
    }

    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const linkError = query.get('error') || hash.get('error');
    const tokenHash = query.get('token_hash');
    const type = query.get('type');

    // strip one-time tokens from url + history
    const cleanUrl = () => window.history.replaceState(null, '', window.location.pathname);

    (async () => {
      if (linkError) {
        cleanUrl();
        setStatus('invalid');
        return;
      }

      if (tokenHash && type === 'recovery') {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
        cleanUrl();
        if (error) {
          setFeedback({ type: 'error', text: withDevDetail('Link này không hợp lệ hoặc đã hết hạn.', error) });
          setStatus('invalid');
        } else {
          setStatus('ready');
        }
        return;
      }

      // pkce (?code=...): exchanged by supabase-js, getSession waits
      const { data } = await supabase.auth.getSession();
      if (query.get('code')) cleanUrl();
      setStatus(data.session ? 'ready' : 'invalid');
    })();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || !supabase) return;

    const passwordError = validatePassword(password);
    if (passwordError) {
      setFeedback({ type: 'error', text: passwordError });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ type: 'error', text: 'Mật khẩu nhập lại không khớp.' });
      return;
    }

    setLoading(true);
    setFeedback(null);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFeedback({ type: 'error', text: withDevDetail(describeUpdateError(error), error) });
      } else {
        setStatus('done');
      }
    } catch {
      setFeedback({ type: 'error', text: 'Lỗi kết nối. Bạn thử lại nha.' });
    } finally {
      // drop password from state asap
      setPassword('');
      setConfirmPassword('');
      setLoading(false);
    }
  };

  return (
    <Layout title="Đặt lại mật khẩu">
      <main className={styles.page}>
        <div className={styles.pageCard}>
          <h2 className={styles.title}>Đặt lại mật khẩu</h2>

          {status === 'checking' && <p className={styles.centered}>Đang kiểm tra link...</p>}

          {status === 'invalid' && (
            <div className={styles.centered}>
              {feedback && (
                <div role="alert" className={clsx(styles.message, styles.error)}>
                  {feedback.text}
                </div>
              )}
              <p>
                Link đặt lại mật khẩu này không hợp lệ hoặc đã hết hạn (mỗi link chỉ dùng được một lần
                và trong thời gian ngắn).
              </p>
              <p>
                Mở form <strong>Đăng nhập</strong>, bấm <strong>Quên mật khẩu?</strong> để lấy link mới,
                rồi mở link đó trên <strong>cùng trình duyệt</strong>.
              </p>
              <Link className="button button--primary" to="/login">
                Tới trang đăng nhập
              </Link>
            </div>
          )}

          {status === 'done' && (
            <div className={styles.centered}>
              <div role="status" className={clsx(styles.message, styles.success)}>
                Đã đổi mật khẩu. Bạn đang đăng nhập rồi đó.
              </div>
              <button
                type="button"
                className={clsx('button button--primary', styles.submit)}
                onClick={() => history.replace('/')}
              >
                Về trang chủ
              </button>
            </div>
          )}

          {status === 'ready' && (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-password">
                  Mật khẩu mới
                </label>
                <input
                  id="reset-password"
                  className={styles.input}
                  type="password"
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_BYTES}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <span className={styles.hint}>Ít nhất 8 kí tự, có cả chữ và số.</span>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="reset-confirm-password">
                  Nhập lại mật khẩu mới
                </label>
                <input
                  id="reset-confirm-password"
                  className={styles.input}
                  type="password"
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_BYTES}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div aria-live="polite">
                {feedback && (
                  <div
                    role={feedback.type === 'error' ? 'alert' : 'status'}
                    className={clsx(
                      styles.message,
                      feedback.type === 'error' ? styles.error : styles.success,
                    )}
                  >
                    {feedback.text}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className={clsx('button button--primary', styles.submit)}
                disabled={loading}
              >
                {loading ? 'Đợi xíu...' : 'Lưu mật khẩu mới'}
              </button>
            </form>
          )}
        </div>
      </main>
    </Layout>
  );
}
