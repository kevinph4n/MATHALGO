import React, { useEffect, useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import {
  BUMP_OPTIONS,
  NOTE_MAX,
  missingDeclaration,
  nextVersion,
  notifyReviewUpdated,
  workflowError,
} from '../../lib/articleWorkflow';
import ArticleView from '../Articles/ArticleView';
import { deleteImage, imageErrorText, listImages, referencedImageNames } from '../../lib/articleImageUpload';
import { extractExternalLinks } from '../../lib/linkSafety';
import AdminDeleteArticle from './AdminDeleteArticle';
import ReviewAudit from './ReviewAudit';
import ReviewNotes from './ReviewNotes';
import StatusBadge from './StatusBadge';
import styles from './styles.module.css';
import { articlePath } from '../../lib/articleFormat';

// 1 bài: đọc + duyệt / trả về kèm góp ý
// onDone(text): quay về hàng chờ với thông báo
export default function ReviewPanel({ id, onDone }) {
  // status: 'loading' | 'ready' | 'notfound' | 'error'
  const [state, setState] = useState({ status: 'loading', article: null, notes: [], isMine: false, errorText: '' });
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [errorText, setErrorText] = useState('');
  const [bump, setBump] = useState(''); // bản sửa: reviewer đổi loại sửa được
  const [folderImages, setFolderImages] = useState({ status: 'loading', names: [], errorText: '' });
  const folder = `articles/${id}`;

  // ảnh đang có trong folder của bài
  useEffect(() => {
    let active = true;
    listImages(folder)
      .then((items) => active && setFolderImages({ status: 'ready', names: items.map((f) => f.name), errorText: '' }))
      .catch((error) => active && setFolderImages({ status: 'error', names: [], errorText: imageErrorText(error) }));
    return () => {
      active = false;
    };
  }, [folder]);

  const audit = useMemo(() => {
    const article = state.article;
    const content = article ? article.content : '';
    const used = referencedImageNames(content);
    // ảnh đã nằm trong 1 bản đã đăng: coi như đang dùng (kg xoá, bản cũ phải còn nguyên)
    for (const name of (article && article.version_image_names) || []) used.add(name);
    const inFolder = new Set(folderImages.names);
    return {
      status: folderImages.status,
      errorText: folderImages.errorText,
      links: article ? extractExternalLinks(`${article.abstract || ''}\n${content}`) : [],
      images: folderImages.names.map((name) => ({ name, used: used.has(name) })),
      declarationMissing: article ? missingDeclaration(article) : [],
      missing: [...used].filter((name) => /^[0-9a-f]{32}\.webp$/.test(name) && !inFolder.has(name)),
    };
  }, [state.article, folderImages]);

  useEffect(() => {
    let active = true;
    (async () => {
      // bản đang chờ duyệt: bài mới hoặc bản sửa của bài đã đăng (supabase/article_versions.sql)
      const [articleRes, notesRes, collabRes] = await Promise.all([
        supabase.rpc('get_article_working_copy', { p_id: Number(id) }),
        supabase.rpc('get_article_reviews', { p_article_id: Number(id) }),
        supabase.rpc('get_working_collaborators', { p_id: Number(id) }),
      ]);
      if (!active) return;
      if (articleRes.error) {
        setState({
          status: 'error',
          article: null,
          notes: [],
          isMine: false,
          errorText: workflowError(articleRes.error, 'Không tải được bài viết.'),
        });
        return;
      }
      if (!articleRes.data) {
        setState({ status: 'notfound', article: null, notes: [], isMine: false, errorText: '' });
        return;
      }
      const [authored] = await attachAuthorUsernames([
        { ...articleRes.data, is_revision: articleRes.data.is_revision && articleRes.data.work_status !== 'published' },
      ]);
      // bản sửa có thể đổi cộng tác viên, lấy danh sách của bản đang chờ duyệt thay vì bản đang đăng
      const article = { ...authored, collaborators: Array.isArray(collabRes.data) ? collabRes.data : [] };
      if (!active) return;
      setBump(article.bump || '');
      setState({
        status: 'ready',
        article,
        notes: Array.isArray(notesRes.data) ? notesRes.data : [],
        isMine: Boolean(article.is_mine),
        errorText: '',
      });
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const decide = async (action) => {
    setErrorText('');
    if (action === 'return' && !note.trim()) {
      setErrorText('Trả bài về thì cần ghi góp ý cho người viết.');
      return;
    }
    const question =
      action === 'publish'
        ? `Duyệt và đăng bài này lên web?${
            audit.images.some((item) => !item.used)
              ? ` ${audit.images.filter((item) => !item.used).length} ảnh không dùng trong bài sẽ bị xoá.`
              : ''
          }`
        : 'Trả bài về cho người viết kèm góp ý này?';
    if (!window.confirm(question)) return;

    setBusy(action);

    // đăng: xoá ảnh trong folder mà bài không dùng (không cho mượn bucket làm chỗ chứa ảnh)
    if (action === 'publish') {
      if (folderImages.status !== 'ready') {
        setErrorText('Chưa kiểm được ảnh của bài. Tải lại trang rồi duyệt lại nha.');
        setBusy('');
        return;
      }
      try {
        for (const image of audit.images.filter((item) => !item.used)) {
          // eslint-disable-next-line no-await-in-loop
          await deleteImage(folder, image.name);
        }
      } catch (error) {
        setErrorText(`Không xoá được ảnh thừa, chưa đăng bài: ${imageErrorText(error)}`);
        setBusy('');
        return;
      }
    }

    const { data: version, error } = await supabase.rpc('review_article', {
      p_id: Number(id),
      p_action: action,
      p_note: note,
      p_bump: state.article.is_revision ? bump || null : null,
    });
    if (error) {
      setErrorText(workflowError(error, 'Không thực hiện được. Bạn thử lại sau nha.'));
      setBusy('');
      return;
    }
    track('article_reviewed', { action });
    notifyReviewUpdated();
    onDone(
      action === 'publish'
        ? `Đã duyệt và đăng “${state.article.title}”${version ? ` (v${version})` : ''}.`
        : `Đã trả “${state.article.title}” về cho người viết.`,
    );
  };

  if (state.status === 'loading') return <div className={styles.notice}>Đang tải bài viết…</div>;
  if (state.status === 'error') {
    return (
      <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
        {state.errorText}
      </div>
    );
  }
  if (state.status === 'notfound') return <div className={styles.notice}>Không tìm thấy bài viết.</div>;

  const { article } = state;
  const pending = article.work_status === 'pending';

  return (
    <div className={styles.review}>
      <div className={styles.reviewArticle}>
        <ArticleView article={article} />
      </div>

      <aside className={styles.reviewSide}>
        <div className={styles.reviewBox}>
          <div className={styles.reviewStatus}>
            Trạng thái: <StatusBadge status={article.work_status} />
          </div>

          {article.is_revision && (
            <div className={styles.revisionBox}>
              <p>
                <strong>Bản sửa</strong> của bài đang đăng <strong>v{article.current_version}</strong>.{' '}
                <Link to={articlePath(article.id)} target="_blank">
                  Xem bản đang đăng
                </Link>
              </p>
              <p className={styles.muted}>Changelog: “{article.changelog || '(trống)'}”</p>
              <label className={styles.field}>
                <span className={styles.label}>Loại sửa (đổi được nếu tác giả chọn sai)</span>
                <select className={styles.input} value={bump} onChange={(event) => setBump(event.target.value)}>
                  {BUMP_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} → v{nextVersion(article.current_version, option.value)}
                      {option.value === article.bump ? ' (tác giả chọn)' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <p className={styles.muted}>
                {BUMP_OPTIONS.find((option) => option.value === bump)?.help} So sánh với bản đang đăng trước khi đăng.
              </p>
            </div>
          )}

          {!pending && (
            <p className={styles.muted}>Bài này đã được xử lý, không còn chờ duyệt.</p>
          )}

          {pending && state.isMine && (
            <p className={styles.muted}>
              Đây là bài của bạn nên bạn không tự duyệt được. Nhờ admin / reviewer khác duyệt nha.
            </p>
          )}

          {pending && !state.isMine && (
            <>
              <label className={styles.field}>
                <span className={styles.label}>Góp ý cho người viết</span>
                <textarea
                  className={clsx(styles.input, styles.noteInput)}
                  value={note}
                  maxLength={NOTE_MAX}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ví dụ: Đoạn 2 công thức bị sai dấu, bạn kiểm tra lại giúp nha. Thêm nguồn tham khảo ở cuối bài."
                />
                <span className={styles.counter}>
                  {note.length}/{NOTE_MAX} · bắt buộc khi trả về, không bắt buộc khi duyệt
                </span>
              </label>

              {errorText && (
                <div role="alert" className={clsx(styles.flash, styles.flashError)}>
                  {errorText}
                </div>
              )}

              <div className={styles.reviewActions}>
                <button
                  type="button"
                  className="button button--warning"
                  disabled={Boolean(busy)}
                  onClick={() => decide('return')}>
                  {busy === 'return' ? 'Đang gửi…' : 'Trả về kèm góp ý'}
                </button>
                <button
                  type="button"
                  className="button button--success"
                  disabled={Boolean(busy)}
                  onClick={() => decide('publish')}>
                  {busy === 'publish' ? 'Đang đăng…' : 'Duyệt & đăng'}
                </button>
              </div>
            </>
          )}
        </div>

        <ReviewAudit folder={folder} audit={audit} />

        <ReviewNotes notes={state.notes} title="Lịch sử duyệt" />

        {/* bài spam / test: xoá luôn thay vì trả về */}
        <AdminDeleteArticle id={article.id} title={article.title} status={article.article_status} redirectTo="/articles/review" />

        <Link to="/articles/review">← Hàng chờ duyệt</Link>
      </aside>
    </div>
  );
}
