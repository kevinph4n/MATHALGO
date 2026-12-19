import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useHistory } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { notifyReviewUpdated, workflowError } from '../../lib/articleWorkflow';
import ArticleView from '../Articles/ArticleView';
import ReviewNotes from './ReviewNotes';
import StatusBadge from './StatusBadge';
import styles from './styles.module.css';

// 1 bài trong thùng rác: đọc lại + khôi phục
export default function DeletedArticleView({ id }) {
  const history = useHistory();
  // status: 'loading' | 'ready' | 'notfound' | 'error'
  const [state, setState] = useState({ status: 'loading', item: null, errorText: '' });
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('admin_deleted_article', { p_id: Number(id) });
      if (!active) return;
      if (error) {
        setState({ status: 'error', item: null, errorText: workflowError(error, 'Không tải được bài này.') });
      } else if (!data) {
        setState({ status: 'notfound', item: null, errorText: '' });
      } else {
        setState({ status: 'ready', item: data, errorText: '' });
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const restore = async () => {
    if (!window.confirm('Khôi phục bài này? Bài sẽ quay lại web y như lúc trước khi xoá.')) return;
    setBusy(true);
    setErrorText('');
    const { data, error } = await supabase.rpc('admin_restore_article', { p_id: Number(id) });
    if (error) {
      setErrorText(workflowError(error, 'Không khôi phục được. Bạn thử lại sau nha.'));
      setBusy(false);
      return;
    }
    track('article_restored');
    notifyReviewUpdated();
    history.replace(articlePath(data));
  };

  if (state.status === 'loading') return <div className={styles.notice}>Đang tải…</div>;
  if (state.status === 'error') {
    return (
      <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
        {state.errorText}
      </div>
    );
  }
  if (state.status === 'notfound') {
    return (
      <div className={styles.notice}>
        <p>Không tìm thấy bài này trong thùng rác (có thể đã được khôi phục).</p>
        <Link to="/articles/deleted">← Bài đã xoá</Link>
      </div>
    );
  }

  const { item } = state;
  const at = formatPostedAt(item.deleted_at);
  const article = {
    id: item.article_id,
    title: item.title,
    topic: item.topic,
    author_name: item.author_name,
    author_username: item.author_username,
    content: item.content,
    created_at: item.created_at,
    view_count: 0,
  };

  return (
    <div className={styles.review}>
      <div>
        <ArticleView article={article} />
      </div>

      <aside className={styles.reviewSide}>
        <div className={styles.reviewBox}>
          <div className={styles.reviewStatus}>
            Trạng thái lúc xoá: <StatusBadge status={item.status} />
          </div>
          <p className={styles.deletedMeta}>
            Xoá bởi <strong>@{item.deleted_by}</strong>
            <br />
            lúc {at.time} {at.date}
          </p>
          {item.reason && <div className={styles.deletedReason}>Lý do: {item.reason}</div>}

          {errorText && (
            <div role="alert" className={clsx(styles.flash, styles.flashError)}>
              {errorText}
            </div>
          )}

          {item.id_taken ? (
            <p className={styles.muted}>
              Không khôi phục được vì đã có bài khác dùng id {item.article_id}. Nhắn dev xử lý nha.
            </p>
          ) : (
            <div className={styles.reviewActions}>
              <button type="button" className="button button--primary" disabled={busy} onClick={restore}>
                {busy ? 'Đang khôi phục…' : 'Khôi phục bài này'}
              </button>
            </div>
          )}
        </div>

        <ReviewNotes notes={item.reviews} title="Lịch sử duyệt" />

        <Link to="/articles/deleted">← Bài đã xoá</Link>
      </aside>
    </div>
  );
}
