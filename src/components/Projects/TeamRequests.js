import React, { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import { TEAM_DISCLAIMER, teamError } from '../../lib/teamRequests';
import useReviewer from '../ArticleWorkflow/useReviewer';
import TeamRequestCard from './TeamRequestCard';
import styles from './styles.module.css';

// hàng chờ duyệt, chỉ admin và reviewer thấy
function ReviewQueue({ onReviewed }) {
  const [items, setItems] = useState(null);
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ kind: '', text: '' });

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('team_request_queue');
    setItems(error || !Array.isArray(data) ? [] : data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (item, action) => {
    setBusyId(item.id);
    setMessage({ kind: '', text: '' });
    const { error } = await supabase.rpc('review_team_request', {
      p_id: item.id,
      p_action: action,
      p_note: notes[item.id] || null,
    });
    setBusyId(null);
    if (error) {
      setMessage({ kind: 'error', text: teamError(error, 'Không duyệt được. Bạn thử lại sau nha.') });
      return;
    }
    setMessage({ kind: 'ok', text: action === 'approve' ? 'Đã duyệt, bài đã hiện bên dưới.' : 'Đã từ chối và báo cho người đăng.' });
    load();
    onReviewed();
  };

  if (!items || items.length === 0) return null;

  return (
    <div className={styles.teamQueue}>
      <h3 className={styles.teamQueueTitle}>Chờ duyệt ({items.length})</h3>
      <p className={styles.teamQueueHint}>
        Mở link đăng ký để chắc chắn cuộc thi có thật và link là trang chính thức. Từ chối thì ghi lý do để người đăng sửa.
      </p>
      {message.text && (
        <p role="status" className={clsx(styles.teamMessage, message.kind === 'error' && styles.teamMessageError)}>
          {message.text}
        </p>
      )}
      <div className={styles.teamList}>
        {items.map((item) => (
          <TeamRequestCard key={item.id} request={item} signedIn>
            <input
              className={styles.teamInput}
              type="text"
              maxLength={500}
              placeholder="Lý do từ chối (bắt buộc khi từ chối)"
              value={notes[item.id] || ''}
              onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })}
            />
            <button
              type="button"
              className="button button--sm button--primary"
              disabled={busyId === item.id}
              onClick={() => review(item, 'approve')}>
              Duyệt
            </button>
            <button
              type="button"
              className="button button--sm button--secondary"
              disabled={busyId === item.id}
              onClick={() => review(item, 'reject')}>
              Từ chối
            </button>
          </TeamRequestCard>
        ))}
      </div>
    </div>
  );
}

// mục tìm đồng đội trên trang Dự án
export default function TeamRequests() {
  const { ready, session, isReviewer } = useReviewer();
  const [state, setState] = useState({ status: 'loading', items: [], errorText: '' });
  const signedIn = Boolean(session);

  const load = useCallback(async () => {
    if (!supabase) {
      setState({ status: 'error', items: [], errorText: 'Trang web chưa được cấu hình (thiếu biến môi trường Supabase).' });
      return;
    }
    const { data, error } = await supabase.rpc('list_team_requests');
    if (error) {
      setState({ status: 'error', items: [], errorText: teamError(error, 'Không tải được bài tìm đồng đội. Bạn thử lại sau nha.') });
    } else {
      setState({ status: 'ready', items: Array.isArray(data) ? data : [], errorText: '' });
    }
  }, []);

  // tải lại khi đăng nhập xong để thấy email liên hệ
  useEffect(() => {
    if (ready) load();
  }, [ready, signedIn, load]);

  return (
    <section id="tim-dong-doi" className={styles.teamSection}>
      <div className={styles.teamHead}>
        <div>
          <h2 className={styles.teamHeading}>Tìm đồng đội cho cuộc thi</h2>
          <p className={styles.teamLead}>
            Có ý tưởng cho một cuộc thi mà còn thiếu người? Đăng lên đây, MathAlgo duyệt xong thì bài hiện cho mọi người cùng
            xem và gửi email ứng tuyển.
          </p>
        </div>
        <Link className="button button--primary" to="/projects/team">
          Đăng ý tưởng tìm đồng đội
        </Link>
      </div>

      <p className={styles.teamDisclaimer}>
        <strong>Lưu ý:</strong> {TEAM_DISCLAIMER}
      </p>

      {isReviewer && <ReviewQueue onReviewed={load} />}

      {state.status === 'loading' && <p className={styles.status}>Đang tải...</p>}
      {state.status === 'error' && (
        <p role="alert" className={styles.status}>
          {state.errorText}
        </p>
      )}
      {state.status === 'ready' && state.items.length === 0 && (
        <p className={styles.status}>Chưa có bài tìm đồng đội nào đang mở.</p>
      )}
      {state.status === 'ready' && state.items.length > 0 && (
        <div className={styles.teamList}>
          {state.items.map((item) => (
            <TeamRequestCard key={item.id} request={item} signedIn={signedIn} />
          ))}
        </div>
      )}
    </section>
  );
}
