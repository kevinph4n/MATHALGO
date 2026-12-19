import React, { useState } from 'react';
import clsx from 'clsx';
import { useHistory } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { notifyReviewUpdated, workflowError } from '../../lib/articleWorkflow';
import useReviewer from './useReviewer';
import styles from './styles.module.css';

const REASON_MAX = 500;

// chỉ admin / reviewer thấy (database cũng tự chặn người khác)
// bài chưa đăng: "Xoá bài viết" -> thùng rác public.deleted_articles (supabase/article_delete.sql)
// bài đã đăng (đã có phiên bản): "Rút bài" -> ẩn nội dung, giữ mọi phiên bản (supabase/article_versions.sql)
export default function AdminDeleteArticle({ id, title, status, redirectTo = '/articles' }) {
  const history = useHistory();
  const { isReviewer } = useReviewer();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  if (!isReviewer || status === 'retracted') return null;
  const retract = status === 'published';

  const remove = async () => {
    if (retract && !reason.trim()) {
      setErrorText('Rút bài thì cần ghi lý do (hiện công khai trên trang bài).');
      return;
    }
    setBusy(true);
    setErrorText('');
    const { error } = retract
      ? await supabase.rpc('admin_retract_article', { p_id: Number(id), p_reason: reason })
      : await supabase.rpc('admin_delete_article', { p_id: Number(id), p_reason: reason });
    if (error) {
      setErrorText(workflowError(error, 'Không xoá được. Bạn thử lại sau nha.'));
      setBusy(false);
      return;
    }
    track(retract ? 'article_retracted' : 'article_deleted');
    notifyReviewUpdated();
    history.replace(redirectTo);
  };

  return (
    <section className={styles.adminBox} aria-label="Quản lý bài viết">
      <div className={styles.adminHead}>
        <span className={styles.adminLabel}>Quản lý · chỉ Admin / Reviewer thấy</span>
        {!open && (
          <button type="button" className={clsx('button button--sm', styles.deleteButton)} onClick={() => setOpen(true)}>
            {retract ? 'Rút bài' : 'Xoá bài viết'}
          </button>
        )}
      </div>

      {open && (
        <div className={styles.adminConfirm}>
          {retract ? (
            <p className={styles.adminWarn}>
              Rút bài <strong>“{title}”</strong>? Bài biến khỏi danh sách, trang bài chỉ còn thông báo “Bài đã bị rút”
              kèm lý do. Mọi phiên bản vẫn được giữ trong database (link đã được trích dẫn vẫn còn).
            </p>
          ) : (
            <p className={styles.adminWarn}>
              Xoá bài <strong>“{title}”</strong>? Bài sẽ biến mất khỏi web ngay (vẫn khôi phục được trên Supabase,
              bảng <code>deleted_articles</code>).
            </p>
          )}
          <label className={styles.field}>
            <span className={styles.label}>{retract ? 'Lý do rút (bắt buộc, hiện công khai)' : 'Lý do (không bắt buộc)'}</span>
            <input
              className={styles.input}
              type="text"
              value={reason}
              maxLength={REASON_MAX}
              onChange={(event) => setReason(event.target.value)}
              placeholder={retract ? 'Ví dụ: chứng minh ở mục 3 sai, tác giả đề nghị rút' : 'Ví dụ: bài test, spam, trùng bài…'}
            />
          </label>
          {errorText && (
            <div role="alert" className={clsx(styles.flash, styles.flashError)}>
              {errorText}
            </div>
          )}
          <div className={styles.cardActions}>
            <button
              type="button"
              className="button button--sm button--secondary"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setErrorText('');
              }}>
              Huỷ
            </button>
            <button type="button" className={clsx('button button--sm', styles.deleteButton)} disabled={busy} onClick={remove}>
              {busy ? 'Đang xử lý…' : retract ? 'Xác nhận rút bài' : 'Xác nhận xoá'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
