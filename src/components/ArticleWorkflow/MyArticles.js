import React, { useCallback, useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { EDITABLE_STATUSES, workflowError } from '../../lib/articleWorkflow';
import TopicBadge from '../Articles/TopicBadge';
import CollabInvites from './CollabInvites';
import StatusBadge from './StatusBadge';
import styles from './styles.module.css';

function dateLine(article) {
  const show = (label, value) => {
    const at = formatPostedAt(value);
    return at.date ? `${label} ${at.time} ${at.date}` : '';
  };
  if (article.status === 'published') return show('Đăng lúc', article.created_at);
  if (article.status === 'pending') return show('Gửi duyệt lúc', article.submitted_at);
  if (article.status === 'returned') return show('Trả về lúc', article.reviewed_at);
  return show('Sửa lần cuối', article.updated_at);
}

// danh sách bài của tôi + thao tác theo trạng thái
export default function MyArticles({ flash }) {
  // status: 'loading' | 'ready' | 'error'
  const [state, setState] = useState({ status: 'loading', articles: [], errorText: '' });
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ kind: flash ? 'ok' : '', text: flash || '' });

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('my_articles');
    if (error) {
      setState({ status: 'error', articles: [], errorText: workflowError(error, 'Không tải được bài của bạn.') });
    } else {
      setState({ status: 'ready', articles: Array.isArray(data) ? data : [], errorText: '' });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (article, rpc, okText, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusyId(article.id);
    setMessage({ kind: '', text: '' });
    const { error } = await supabase.rpc(rpc, { p_id: article.id });
    setBusyId(null);
    if (error) {
      setMessage({ kind: 'error', text: workflowError(error, 'Không thực hiện được. Bạn thử lại sau nha.') });
    } else {
      setMessage({ kind: 'ok', text: okText });
    }
    load();
  };

  return (
    <>
      <CollabInvites />

      <div className={styles.listHead}>
        <h2 className={styles.sectionTitle}>Bài viết của tôi</h2>
        <Link className="button button--primary" to="/articles/write?new=1">
          + Viết bài mới
        </Link>
      </div>

      {message.text && (
        <div role="status" className={clsx(styles.flash, message.kind === 'error' && styles.flashError)}>
          {message.text}
        </div>
      )}

      {state.status === 'loading' && <div className={styles.notice}>Đang tải…</div>}
      {state.status === 'error' && (
        <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
          {state.errorText}
        </div>
      )}
      {state.status === 'ready' && state.articles.length === 0 && (
        <div className={styles.notice}>Bạn chưa có bài nào. Bấm “Viết bài mới” để bắt đầu nha.</div>
      )}

      {state.status === 'ready' && state.articles.length > 0 && (
        <ul className={styles.cards}>
          {state.articles.map((article) => {
            // bài đã đăng: có thể đang có bản sửa (revision_status), xem supabase/article_versions.sql
            const published = article.status === 'published';
            const revision = published ? article.revision_status : null;
            const work = revision || article.status;
            const editable = EDITABLE_STATUSES.includes(work);
            const busy = busyId === article.id;
            return (
              <li key={article.id} className={clsx(styles.card, styles[`card_${work}`])}>
                <div className={styles.cardTop}>
                  <StatusBadge status={work} />
                  {revision && <span className={styles.mine}>Bản sửa</span>}
                  {article.latest_version && <span className={styles.versionTag}>v{article.latest_version}</span>}
                  <TopicBadge topic={article.topic} />
                  <span className={styles.cardDate}>{dateLine({ ...article, status: work })}</span>
                </div>
                <div className={styles.cardTitle}>{article.title}</div>

                {work === 'returned' && article.last_note && (
                  <div className={styles.cardNote}>
                    <strong>Góp ý:</strong> {article.last_note}
                  </div>
                )}

                <div className={styles.cardActions}>
                  {editable && (
                    <Link className="button button--sm button--primary" to={`/articles/write?id=${article.id}`}>
                      {work === 'returned' ? 'Sửa theo góp ý' : revision ? 'Sửa tiếp bản sửa' : 'Sửa tiếp'}
                    </Link>
                  )}
                  {published && !revision && (
                    <Link className="button button--sm button--secondary" to={`/articles/write?id=${article.id}`}>
                      Tạo bản sửa
                    </Link>
                  )}
                  {work === 'pending' && (
                    <button
                      type="button"
                      className="button button--sm button--secondary"
                      disabled={busy}
                      onClick={() =>
                        act(article, 'withdraw_my_article', 'Đã rút về nháp. Bạn sửa xong thì gửi duyệt lại nha.')
                      }>
                      Rút lại để sửa
                    </button>
                  )}
                  <Link
                    className="button button--sm button--secondary button--outline"
                    to={articlePath(article.id)}>
                    {published || article.status === 'retracted' ? 'Xem bài' : 'Xem trước'}
                  </Link>
                  {editable && (
                    <button
                      type="button"
                      className={clsx('button button--sm button--link', styles.dangerLink)}
                      disabled={busy}
                      onClick={() =>
                        revision
                          ? act(
                              article,
                              'delete_my_article',
                              'Đã huỷ bản sửa. Bài đang đăng giữ nguyên.',
                              `Huỷ bản sửa của “${article.title}”? Bản đang đăng không bị ảnh hưởng.`,
                            )
                          : act(article, 'delete_my_article', 'Đã xoá bài.', `Xoá hẳn bài “${article.title}”? Không khôi phục được.`)
                      }>
                      {revision ? 'Huỷ bản sửa' : 'Xoá'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
