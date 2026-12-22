import React, { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import {
  EMAIL_RE,
  HTTPS_RE,
  TEAM_DISCLAIMER,
  TEAM_LIMITS,
  teamError,
  todayVN,
} from '../../lib/teamRequests';
import useReviewer from '../../components/ArticleWorkflow/useReviewer';
import useMyProfile from '../../components/Profile/useMyProfile';
import TeamRequestCard from '../../components/Projects/TeamRequestCard';
import styles from '../../components/Projects/styles.module.css';

const EMPTY = {
  email: '',
  name: '',
  link: '',
  deadline: '',
  summary: '',
  teammates: '',
  slots: '1',
  idea: '',
  confirmed: false,
};

function lengthError(value, [min, max], label) {
  const n = value.trim().length;
  if (n < min) return `${label} cần ít nhất ${min} ký tự.`;
  if (n > max) return `${label} tối đa ${max} ký tự.`;
  return '';
}

// kiểm tra giống phía server để báo lỗi ngay trên form
function validate(form) {
  const errors = {};
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Email chưa đúng định dạng.';
  const nameError = lengthError(form.name, TEAM_LIMITS.competitionName, 'Tên cuộc thi');
  if (nameError) errors.name = nameError;
  if (!HTTPS_RE.test(form.link.trim())) errors.link = 'Link phải bắt đầu bằng https://';
  if (!form.deadline) errors.deadline = 'Chọn hạn đăng ký của cuộc thi.';
  else if (form.deadline < todayVN()) errors.deadline = 'Hạn đăng ký phải từ hôm nay trở đi.';
  const summaryError = lengthError(form.summary, TEAM_LIMITS.summary, 'Mô tả cuộc thi');
  if (summaryError) errors.summary = summaryError;
  const teammatesError = lengthError(form.teammates, TEAM_LIMITS.teammates, 'Mô tả đồng đội');
  if (teammatesError) errors.teammates = teammatesError;
  const ideaError = lengthError(form.idea, TEAM_LIMITS.idea, 'Ý tưởng');
  if (ideaError) errors.idea = ideaError;
  if (!form.confirmed) errors.confirmed = 'Bạn cần xác nhận trước khi gửi.';
  return errors;
}

function Field({ label, hint, error, count, children }) {
  return (
    <label className={styles.teamField}>
      <span className={styles.teamLabel}>{label}</span>
      {hint && <span className={styles.teamHint}>{hint}</span>}
      {children}
      <span className={styles.teamFieldFoot}>
        {error ? <span className={styles.teamFieldError}>{error}</span> : <span />}
        {count}
      </span>
    </label>
  );
}

function Counter({ value, max }) {
  return (
    <span className={styles.teamCounter}>
      {value.trim().length}/{max}
    </span>
  );
}

function MyRequests({ reloadKey }) {
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [errorText, setErrorText] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('my_team_requests');
    setItems(error || !Array.isArray(data) ? [] : data);
  }, []);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  const close = async (item) => {
    if (!window.confirm(`Đóng bài tìm đồng đội cho “${item.competition_name}”? Bài sẽ không hiện nữa.`)) return;
    setBusyId(item.id);
    setErrorText('');
    const { error } = await supabase.rpc('close_my_team_request', { p_id: item.id });
    setBusyId(null);
    if (error) setErrorText(teamError(error, 'Không đóng được bài. Bạn thử lại sau nha.'));
    load();
  };

  if (!items || items.length === 0) return null;

  return (
    <section id="bai-cua-toi" className={styles.teamMine}>
      <h2 className={styles.teamHeading}>Bài của tôi</h2>
      {errorText && (
        <p role="alert" className={clsx(styles.teamMessage, styles.teamMessageError)}>
          {errorText}
        </p>
      )}
      <div className={styles.teamList}>
        {items.map((item) => (
          <TeamRequestCard key={item.id} request={item} showStatus signedIn>
            {(item.status === 'pending' || item.status === 'approved') && (
              <button
                type="button"
                className="button button--sm button--secondary"
                disabled={busyId === item.id}
                onClick={() => close(item)}>
                {item.status === 'approved' ? 'Đã đủ người, đóng bài' : 'Rút bài'}
              </button>
            )}
          </TeamRequestCard>
        ))}
      </div>
    </section>
  );
}

// /projects/team, form gửi ý tưởng tìm đồng đội, gửi xong chờ MathAlgo duyệt
export default function TeamRequestPage() {
  const { ready, session } = useReviewer();
  const { profile, loading: profileLoading } = useMyProfile(session?.user?.id);
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ kind: '', text: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const email = session?.user?.email;
    if (email) setForm((current) => (current.email ? current : { ...current, email }));
  }, [session]);

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const errors = validate(form);
  const shown = touched ? errors : {};

  const submit = async (event) => {
    event.preventDefault();
    setTouched(true);
    setMessage({ kind: '', text: '' });
    if (Object.keys(errors).length > 0) return;
    setBusy(true);
    const { error } = await supabase.rpc('submit_team_request', {
      p_contact_email: form.email.trim(),
      p_competition_name: form.name.trim(),
      p_competition_link: form.link.trim(),
      p_registration_deadline: form.deadline,
      p_competition_summary: form.summary.trim(),
      p_teammates_wanted: form.teammates.trim(),
      p_slots: Number(form.slots),
      p_idea: form.idea.trim(),
      p_confirmed: form.confirmed,
    });
    setBusy(false);
    if (error) {
      setMessage({ kind: 'error', text: teamError(error, 'Không gửi được. Bạn thử lại sau nha.') });
      return;
    }
    setForm({ ...EMPTY, email: form.email });
    setTouched(false);
    setMessage({ kind: 'ok', text: 'Đã gửi. MathAlgo duyệt xong bài sẽ hiện ở trang Dự án và bạn nhận được thông báo.' });
    setReloadKey((n) => n + 1);
  };

  let body;
  if (!ready || (session && profileLoading)) {
    body = <p className={styles.status}>Đang tải...</p>;
  } else if (!session) {
    body = (
      <div className={styles.teamGate}>
        <p>Bạn cần đăng nhập tài khoản MathAlgo để đăng bài tìm đồng đội.</p>
        <Link className="button button--primary" to="/login?next=/projects/team">
          Đăng nhập
        </Link>
      </div>
    );
  } else if (!profile?.username) {
    body = (
      <div className={styles.teamGate}>
        <p>Bạn cần đặt username ở trang cá nhân trước, để người khác biết ai đang tìm đồng đội.</p>
        <Link className="button button--primary" to="/profile">
          Tới trang cá nhân
        </Link>
      </div>
    );
  } else {
    body = (
      <>
        <form className={styles.teamForm} onSubmit={submit} noValidate>
          <Field
            label="Email liên hệ"
            hint="Người muốn vào đội sẽ gửi email về đây. Email chỉ hiện cho thành viên đã đăng nhập."
            error={shown.email}>
            <input className={styles.teamInput} type="email" value={form.email} onChange={set('email')} maxLength={254} />
          </Field>

          <Field label="Tên cuộc thi" error={shown.name} count={<Counter value={form.name} max={TEAM_LIMITS.competitionName[1]} />}>
            <input
              className={styles.teamInput}
              type="text"
              value={form.name}
              onChange={set('name')}
              maxLength={TEAM_LIMITS.competitionName[1]}
              placeholder="Ví dụ: Olympic Toán học Sinh viên 2027"
            />
          </Field>

          <div className={styles.teamRow}>
            <Field label="Link đăng ký chính thức" hint="MathAlgo duyệt dựa trên link này." error={shown.link}>
              <input
                className={styles.teamInput}
                type="url"
                value={form.link}
                onChange={set('link')}
                maxLength={2000}
                placeholder="https://"
              />
            </Field>
            <Field label="Hạn đăng ký" hint="Qua hạn thì bài tự ẩn." error={shown.deadline}>
              <input className={styles.teamInput} type="date" min={todayVN()} value={form.deadline} onChange={set('deadline')} />
            </Field>
          </div>

          <Field
            label="Mô tả cuộc thi"
            hint="2 tới 3 dòng: cuộc thi về gì, ai tổ chức, thi theo hình thức nào."
            error={shown.summary}
            count={<Counter value={form.summary} max={TEAM_LIMITS.summary[1]} />}>
            <textarea
              className={styles.teamInput}
              rows={3}
              value={form.summary}
              onChange={set('summary')}
              maxLength={TEAM_LIMITS.summary[1]}
            />
          </Field>

          <div className={styles.teamRow}>
            <Field
              label="Đồng đội cần tìm"
              hint="Cần người biết gì, làm phần nào trong đội."
              error={shown.teammates}
              count={<Counter value={form.teammates} max={TEAM_LIMITS.teammates[1]} />}>
              <textarea
                className={styles.teamInput}
                rows={3}
                value={form.teammates}
                onChange={set('teammates')}
                maxLength={TEAM_LIMITS.teammates[1]}
              />
            </Field>
            <Field label="Số người cần tìm">
              <select className={styles.teamInput} value={form.slots} onChange={set('slots')}>
                {Array.from({ length: TEAM_LIMITS.slots[1] }, (_, i) => String(i + 1)).map((n) => (
                  <option key={n} value={n}>
                    {n} người
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            label="Ý tưởng hiện tại (sơ lược)"
            hint="Đội định làm gì, đã có gì rồi. Không cần chi tiết, đủ để người đọc biết có hợp với mình không."
            error={shown.idea}
            count={<Counter value={form.idea} max={TEAM_LIMITS.idea[1]} />}>
            <textarea className={styles.teamInput} rows={4} value={form.idea} onChange={set('idea')} maxLength={TEAM_LIMITS.idea[1]} />
          </Field>

          <p className={styles.teamDisclaimer}>
            <strong>Lưu ý:</strong> {TEAM_DISCLAIMER}
          </p>

          <label className={styles.teamCheck}>
            <input type="checkbox" checked={form.confirmed} onChange={set('confirmed')} />
            <span>
              Tôi xác nhận thông tin trên là thật, cuộc thi có thật, và đồng ý để email liên hệ hiện cho thành viên đã đăng nhập.
            </span>
          </label>
          {shown.confirmed && <span className={styles.teamFieldError}>{shown.confirmed}</span>}

          {message.text && (
            <p role="status" className={clsx(styles.teamMessage, message.kind === 'error' && styles.teamMessageError)}>
              {message.text}
            </p>
          )}

          <div className={styles.teamSubmit}>
            <button type="submit" className="button button--primary" disabled={busy}>
              {busy ? 'Đang gửi...' : 'Gửi duyệt'}
            </button>
          </div>
        </form>

        <MyRequests reloadKey={reloadKey} />
      </>
    );
  }

  return (
    <Layout title="Đăng ý tưởng tìm đồng đội" description="Đăng ý tưởng cho cuộc thi và tìm đồng đội trên MathAlgo">
      <main className={styles.teamPage}>
        <Link className={styles.teamBack} to="/projects#tim-dong-doi">
          ← Về trang Dự án
        </Link>
        <h1>Đăng ý tưởng tìm đồng đội</h1>
        <p className={styles.teamLead}>
          Điền đủ các ô bên dưới rồi bấm Gửi duyệt. MathAlgo kiểm tra cuộc thi và link đăng ký, duyệt xong bài sẽ hiện ở trang
          Dự án.
        </p>
        {body}
      </main>
    </Layout>
  );
}
