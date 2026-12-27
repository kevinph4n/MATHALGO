import React, { useEffect, useRef, useState } from 'react';
import { track } from '../../lib/analytics';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { supabase } from '../../supabaseClient';
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_BYTES,
  normalizeEmail,
  sanitizeText,
  validateEmail,
  validatePassword,
} from '../../lib/authValidation';
import styles from './styles.module.css';

const MAX_FAILED_ATTEMPTS = 5; // consecutive failures before a temporary lock-out
const BASE_LOCK_SECONDS = 30;
const MAX_LOCK_SECONDS = 300;
const RESEND_COOLDOWN_SECONDS = 60; // supabase: 1 confirmation e-mail per address per 60s

// localhost only: append raw supabase error
function withDevDetail(text, error) {
  if (process.env.NODE_ENV === 'production' || !error) return text;
  return `${text} [DEV: ${error.status ?? ''} ${error.code ?? ''} – ${error.message ?? ''}]`;
}

// localhost only: log raw supabase error
function logAuthError(where, error) {
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.warn(`[auth:${where}]`, error?.status, error?.code, error?.message);
  }
}

// safe error messages, generic sign-in failure (no account enumeration)
function describeAuthError(error, mode) {
  const code = error?.code || '';
  if (error?.status === 429 || code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit') {
    return 'Thử quá nhiều lần rồi. Bạn đợi vài phút rồi thử lại nha.';
  }
  if (mode === 'signin') {
    if (code === 'email_not_confirmed') {
      return 'Email của bạn chưa được xác nhận. Kiểm tra hộp thư nha.';
    }
    return 'Sai email hoặc mật khẩu.';
  }
  if (code === 'weak_password') return 'Mật khẩu yếu quá. Dùng mật khẩu dài hơn, khó đoán hơn nha.';
  if (code === 'signup_disabled') return 'Hiện đang tạm đóng đăng ký.';
  return 'Chưa đăng ký được. Bạn thử lại sau nha.';
}

// sign-in / sign-up form (modal + /login)
export default function AuthForm({ initialMode = 'signin', onSuccess }) {
  const { siteConfig } = useDocusaurusContext();

  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', text }
  // pending confirmation e-mail (resend button)
  const [pendingEmail, setPendingEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [resendTick, setResendTick] = useState(() => Date.now());

  // client-side brute-force throttle (server rate-limits too)
  const failuresRef = useRef(0);
  const lockCountRef = useRef(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (lockedUntil <= Date.now()) return undefined;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockedUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const secondsLeft = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = secondsLeft > 0;
  const isSignUp = mode === 'signup';
  const isForgot = mode === 'forgot';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    setPendingEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const registerFailure = () => {
    failuresRef.current += 1;
    if (failuresRef.current >= MAX_FAILED_ATTEMPTS) {
      const seconds = Math.min(BASE_LOCK_SECONDS * 2 ** lockCountRef.current, MAX_LOCK_SECONDS);
      lockCountRef.current += 1;
      failuresRef.current = 0;
      const until = Date.now() + seconds * 1000;
      setLockedUntil(until);
      setNow(Date.now());
    }
  };

  useEffect(() => {
    if (resendAvailableAt <= Date.now()) return undefined;
    const id = setInterval(() => setResendTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [resendAvailableAt]);

  const resendSecondsLeft = Math.max(0, Math.ceil((resendAvailableAt - resendTick) / 1000));

  const handleResend = async () => {
    if (!supabase || !pendingEmail || resending || resendSecondsLeft > 0) return;
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingEmail,
        options: { emailRedirectTo: `${window.location.origin}${siteConfig.baseUrl}` },
      });
      if (error) {
        logAuthError('resend', error);
        const rateLimited =
          error.status === 429 || error.code === 'over_email_send_rate_limit';
        setFeedback({
          type: 'error',
          text: rateLimited
            ? 'Gửi quá nhiều email rồi. Đợi một chút rồi thử lại nha.'
            : withDevDetail('Chưa gửi lại được email xác nhận. Bạn thử lại sau nha.', error),
        });
      } else {
        setFeedback({
          type: 'success',
          text: `Đã gửi lại email xác nhận tới ${pendingEmail}. Nhớ kiểm tra cả mục Spam nha.`,
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Lỗi kết nối. Bạn thử lại nha.' });
    } finally {
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      setResendTick(Date.now());
      setResending(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || locked) return;

    if (!supabase) {
      setFeedback({ type: 'error', text: 'Chức năng đăng nhập chưa được cấu hình.' });
      return;
    }

    const cleanEmail = normalizeEmail(email);
    const emailError = validateEmail(cleanEmail);
    if (emailError) {
      setFeedback({ type: 'error', text: emailError });
      return;
    }

    if (isForgot) {
      setLoading(true);
      setFeedback(null);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}${siteConfig.baseUrl}reset-password`,
        });
        if (error) {
          logAuthError('forgot', error);
          const rateLimited =
            error.status === 429 || error.code === 'over_email_send_rate_limit';
          setFeedback({
            type: 'error',
            text: withDevDetail(
              rateLimited
                ? 'Gửi yêu cầu nhiều quá. Đợi một chút rồi thử lại nha.'
                : 'Chưa gửi được email. Bạn thử lại sau nha.',
              error,
            ),
          });
        } else {
          // same message either way (no account enumeration)
          setFeedback({
            type: 'success',
            text: 'Nếu email này đã đăng ký, tụi mình đã gửi link đặt lại mật khẩu. Kiểm tra hộp thư (cả Spam) và mở link trong vòng 1 giờ nha.',
          });
        }
      } catch {
        setFeedback({ type: 'error', text: 'Lỗi kết nối. Bạn thử lại nha.' });
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isSignUp) {
      const passwordError = validatePassword(password);
      if (passwordError) {
        setFeedback({ type: 'error', text: passwordError });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({ type: 'error', text: 'Mật khẩu nhập lại không khớp.' });
        return;
      }
    } else if (!password) {
      setFeedback({ type: 'error', text: 'Bạn chưa nhập mật khẩu.' });
      return;
    }

    setLoading(true);
    setFeedback(null);
    setPendingEmail('');

    try {
      if (isSignUp) {
        const cleanName = sanitizeText(fullName, NAME_MAX_LENGTH);
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: cleanName ? { full_name: cleanName } : {},
            emailRedirectTo: `${window.location.origin}${siteConfig.baseUrl}`,
          },
        });

        if (!error) track('signed_up');
        if (error) {
          logAuthError('signup', error);
          registerFailure();
          setFeedback({ type: 'error', text: withDevDetail(describeAuthError(error, 'signup'), error) });
        } else if (data.session) {
          // e-mail confirmation off: already signed in
          if (onSuccess) onSuccess(data.session);
        } else {
          // same message either way (no account enumeration)
          setPendingEmail(cleanEmail);
          setResendAvailableAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
          setResendTick(Date.now());
          setFeedback({
            type: 'success',
            text: 'Nếu email hợp lệ, tụi mình đã gửi email xác nhận. Mở email (kiểm tra cả Spam) và bấm vào link để hoàn tất đăng ký nha.',
          });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          logAuthError('signin', error);
          if (error.code === 'email_not_confirmed') setPendingEmail(cleanEmail);
          registerFailure();
          setFeedback({ type: 'error', text: withDevDetail(describeAuthError(error, 'signin'), error) });
        } else {
          failuresRef.current = 0;
          lockCountRef.current = 0;
          if (onSuccess) onSuccess(data.session);
        }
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
    <div className={styles.card}>
      <h2 id="auth-form-title" className={styles.title}>
        {isForgot ? 'Quên mật khẩu' : isSignUp ? 'Tạo tài khoản' : 'Đăng nhập'}
      </h2>

      {isForgot ? (
        <p className={styles.hint}>
          Nhập email bạn đã dùng để đăng ký. Tụi mình sẽ gửi link để bạn đặt mật khẩu mới.
        </p>
      ) : (
      <div className={styles.tabs} role="tablist" aria-label="Chế độ tài khoản">
        <button
          type="button"
          role="tab"
          aria-selected={!isSignUp}
          className={clsx(styles.tab, !isSignUp && styles.tabActive)}
          onClick={() => switchMode('signin')}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSignUp}
          className={clsx(styles.tab, isSignUp && styles.tabActive)}
          onClick={() => switchMode('signup')}
        >
          Đăng ký
        </button>
      </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {isSignUp && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-full-name">
              Họ và tên (không bắt buộc)
            </label>
            <input
              id="auth-full-name"
              className={styles.input}
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX_LENGTH}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Tên của bạn"
            />
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-email">
            Email
          </label>
          <input
            id="auth-email"
            className={styles.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={EMAIL_MAX_LENGTH}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        {!isForgot && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="auth-password">
            Mật khẩu
          </label>
          <input
            id="auth-password"
            className={styles.input}
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            maxLength={PASSWORD_MAX_BYTES}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {isSignUp && (
            <span className={styles.hint}>Ít nhất 8 kí tự, có cả chữ và số.</span>
          )}
          {!isSignUp && (
            <button
              type="button"
              className="button button--link button--sm"
              style={{ alignSelf: 'flex-end', padding: 0 }}
              onClick={() => switchMode('forgot')}
            >
              Quên mật khẩu?
            </button>
          )}
        </div>
        )}

        {isSignUp && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-confirm-password">
              Nhập lại mật khẩu
            </label>
            <input
              id="auth-confirm-password"
              className={styles.input}
              type="password"
              autoComplete="new-password"
              maxLength={PASSWORD_MAX_BYTES}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        )}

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
          {pendingEmail && (
            <button
              type="button"
              className={clsx('button button--link', styles.submit)}
              onClick={handleResend}
              disabled={resending || resendSecondsLeft > 0}
            >
              {resending
                ? 'Đang gửi lại...'
                : resendSecondsLeft > 0
                  ? `Chưa nhận được email? Gửi lại sau ${resendSecondsLeft}s`
                  : 'Chưa nhận được email? Gửi lại email xác nhận'}
            </button>
          )}
          {locked && (
            <div role="alert" className={clsx(styles.message, styles.error)}>
              Thử quá nhiều lần rồi. Đợi {secondsLeft} giây nha.
            </div>
          )}
        </div>

        <button
          type="submit"
          className={clsx('button button--primary', styles.submit)}
          disabled={loading || locked}
        >
          {loading
            ? 'Đợi xíu...'
            : isForgot
              ? 'Gửi link đặt lại'
              : isSignUp
                ? 'Đăng ký'
                : 'Đăng nhập'}
        </button>
        {isSignUp && (
          <p className={styles.legal}>
            Khi đăng ký, bạn đồng ý với{' '}
            <a href="/privacy" target="_blank" rel="noopener">
              Chính sách bảo mật
            </a>
            .
          </p>
        )}
        {isForgot && (
          <button
            type="button"
            className={clsx('button button--link', styles.submit)}
            onClick={() => switchMode('signin')}
          >
            ← Quay lại đăng nhập
          </button>
        )}
      </form>
    </div>
  );
}
