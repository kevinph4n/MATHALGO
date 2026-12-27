import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { analyzeLatexContext } from '../../lib/latexRecommend';
import {
  ABSTRACT_MAX,
  AUTHOR_TOPICS,
  CONTENT_MAX,
  EDITABLE_STATUSES,
  missingDeclaration,
  REVIEWER_TOPICS,
  TITLE_MAX,
  workflowError,
} from '../../lib/articleWorkflow';
import { articlePath, formatCount } from '../../lib/articleFormat';
import { clearLocalDraft, readLocalDraft, writeLocalDraft } from '../../lib/articleDraft';
import ArticleView from '../Articles/ArticleView';
import BlockEditor from './BlockEditor';
import CollaboratorsField from './CollaboratorsField';
import DeclarationForm from './DeclarationForm';
import EditorImages from './EditorImages';
import { LatexRecommendPopup, LatexToolbox } from './LatexAssist';
import LiveMathEditor from './LiveMathEditor';
import ReviewNotes from './ReviewNotes';
import RevisionMetaForm from './RevisionMetaForm';
import StatusBadge from './StatusBadge';
import styles from './styles.module.css';

// tự lưu lên server sau mỗi 2 phút nếu có thay đổi, còn trên máy thì lưu ngay sau khi ngừng gõ
const AUTOSAVE_MS = 2 * 60 * 1000;
const LOCAL_SAVE_MS = 1000;

const clock = (value = Date.now()) => {
  const at = new Date(value);
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
};

const EMPTY = {
  title: '',
  topic: AUTHOR_TOPICS[0],
  abstract: '',
  content: '',
  ai_use: '',
  ai_detail: '',
  tools_detail: '',
  contribution: '',
  sources_confirmed: false,
  bump: '',
  changelog: '',
};

// viết mới (id = null) hoặc sửa bài nháp / bị trả về
// onSaved(id): sau lần lưu đầu của bài mới, onSubmitted(): sau khi gửi duyệt
export default function ArticleEditor({ id, userId, isReviewer, authorName, onSaved, onSubmitted }) {
  // status: 'loading' | 'ready' | 'locked' | 'notfound' | 'error'
  // isRevision: đang soạn bản sửa của bài đã đăng (người đọc vẫn thấy bản cũ), currentVersion: bản đang đăng
  const [load, setLoad] = useState({
    status: id ? 'loading' : 'ready',
    articleStatus: 'draft',
    isRevision: false,
    currentVersion: null,
    errorText: '',
  });
  const [form, setForm] = useState(EMPTY);
  const [notes, setNotes] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [tab, setTab] = useState('write');
  // 'blocks': editor dạng khối (mặc định, dễ dùng) | 'text': gõ thẳng cú pháp (người quen LaTeX). Cùng 1 chuỗi chữ.
  const [mode, setMode] = useState('blocks');
  const blockEditorRef = useRef(null);

  // nhớ chế độ người dùng chọn (trình duyệt chặn lưu thì thôi)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('mathalgo:editorMode');
      if (saved === 'text' || saved === 'blocks') setMode(saved);
    } catch {
      // kg sao
    }
  }, []);
  const switchMode = (next) => {
    setMode(next);
    try {
      window.localStorage.setItem('mathalgo:editorMode', next);
    } catch {
      // kg sao
    }
  };
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState({ kind: '', text: '' });
  const [dirty, setDirtyState] = useState(false);
  // đếm số lần sửa, lưu xong mà số này đã tăng nghĩa là người viết vừa gõ thêm trong lúc lưu
  const editSeqRef = useRef(0);
  const setDirty = useCallback((value) => {
    if (value) editSeqRef.current += 1;
    setDirtyState(value);
  }, []);
  // lần lưu đang chạy, lưu tay và tự lưu phải xếp hàng, không thì bài mới bị tạo 2 lần
  const savingRef = useRef(null);
  // kind là '' | 'saving' | 'ok' | 'local' | 'error'
  const [autosave, setAutosave] = useState({ kind: '', at: 0 });
  const [recovery, setRecovery] = useState(null);
  const savedIdRef = useRef(undefined);
  const contentRef = useRef(null);

  // tính năng Recommend / Auto-correct & Live Math cho chế độ gõ LaTeX
  const [recommendEnabled, setRecommendEnabled] = useState(true);
  const [liveMathEnabled, setLiveMathEnabled] = useState(true);
  const [caretPos, setCaretPos] = useState(0);
  const [editorFocused, setEditorFocused] = useState(false);
  const [dismissedKey, setDismissedKey] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [popupLayout, setPopupLayout] = useState({
    coords: { top: 28, left: 16, lineHeight: 22 },
    editorSize: { width: 600, height: 420 },
  });
  const composingRef = useRef(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('mathalgo:latexRecommend');
      if (saved === '0') setRecommendEnabled(false);
      const savedLive = window.localStorage.getItem('mathalgo:latexLiveMath');
      if (savedLive === '0') setLiveMathEnabled(false);
    } catch {
      // kg sao
    }
  }, []);

  const toggleRecommend = () => {
    setRecommendEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('mathalgo:latexRecommend', next ? '1' : '0');
      } catch {
        // kg sao
      }
      return next;
    });
    setDismissedKey('');
  };

  const toggleLiveMath = () => {
    setLiveMathEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('mathalgo:latexLiveMath', next ? '1' : '0');
      } catch {
        // kg sao
      }
      return next;
    });
  };

  // 1) load the article being edited
  useEffect(() => {
    // url just changed to ?id=<new id> after the first save: already loaded, keep the form
    if (id && savedIdRef.current === id) return undefined;
    savedIdRef.current = id;
    setMessage({ kind: '', text: '' });
    setAutosave({ kind: '', at: 0 });
    setRecovery(readLocalDraft(userId, id));
    if (!id) {
      setLoad({ status: 'ready', articleStatus: 'draft', isRevision: false, currentVersion: null, errorText: '' });
      setForm(EMPTY);
      setNotes([]);
      setCollaborators([]);
      return undefined;
    }

    let active = true;
    (async () => {
      // bản đang làm việc: bài nháp, hoặc bản sửa của bài đã đăng (xem supabase/article_versions.sql)
      const [workRes, notesRes, collabRes] = await Promise.all([
        supabase.rpc('get_article_working_copy', { p_id: Number(id) }),
        supabase.rpc('get_article_reviews', { p_article_id: Number(id) }),
        supabase.rpc('get_working_collaborators', { p_id: Number(id) }),
      ]);
      if (!active) return;
      const { data, error } = workRes;
      if (error) {
        setLoad({
          status: 'error',
          articleStatus: '',
          isRevision: false,
          currentVersion: null,
          errorText: workflowError(error, 'Không tải được bài viết.'),
        });
        return;
      }
      if (!data || !data.is_mine) {
        // not found, or someone else's article (admin / reviewer can read it, not edit it)
        setLoad({ status: 'notfound', articleStatus: '', isRevision: false, currentVersion: null, errorText: '' });
        return;
      }
      setForm({
        title: data.title || '',
        topic: data.topic || AUTHOR_TOPICS[0],
        abstract: data.abstract || '',
        content: data.content || '',
        ai_use: data.ai_use || '',
        ai_detail: data.ai_detail || '',
        tools_detail: data.tools_detail || '',
        contribution: data.contribution || '',
        sources_confirmed: Boolean(data.sources_confirmed),
        bump: data.bump || '',
        changelog: data.changelog || '',
      });
      setNotes(Array.isArray(notesRes.data) ? notesRes.data : []);
      setCollaborators(Array.isArray(collabRes.data) ? collabRes.data : []);
      // bài đã đăng chưa có bản sửa (work_status = published): mở editor, lưu lần đầu là tạo bản sửa
      const editable =
        EDITABLE_STATUSES.includes(data.work_status) || (data.is_revision && data.work_status === 'published');
      setLoad({
        status: editable ? 'ready' : 'locked',
        articleStatus: data.work_status,
        isRevision: Boolean(data.is_revision),
        currentVersion: data.current_version || null,
        errorText: '',
      });
      setDirty(false);
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // 2) warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // chỉ cho chọn chủ đề DB nhận. Draft cũ mang chủ đề đã bỏ (vd "Kiến thức") -> bắt chọn lại,
  // trước đây nhét chủ đề cũ vào ô chọn như thể còn hợp lệ -> bấm lưu bị DB chặn bad_topic
  const topics = isReviewer ? REVIEWER_TOPICS : AUTHOR_TOPICS;
  const topicValid = topics.includes(form.topic);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setDirty(true);
  };

  const runSave = async () => {
    const seq = editSeqRef.current;
    if (!topicValid) throw new Error('bad_topic'); // báo ngay, kg cần gọi DB
    const { data, error } = await supabase.rpc('save_my_article', {
      p_id: savedIdRef.current ? Number(savedIdRef.current) : null,
      p_title: form.title,
      p_topic: form.topic,
      p_content: form.content,
      p_abstract: form.abstract,
    });
    if (error) throw error;
    const newId = String(data);
    const isFirstSave = !savedIdRef.current;
    // nhớ id ngay, mấy bước sau có lỗi thì lần lưu kế vẫn sửa đúng bài này chứ không tạo bài mới
    savedIdRef.current = newId;
    if (isFirstSave) {
      clearLocalDraft(userId, null);
      writeLocalDraft(userId, newId, snapshotRef.current);
      if (onSaved) onSaved(newId);
    }
    // khai báo lưu riêng (cùng lúc với nội dung)
    const declaration = await supabase.rpc('save_my_article_declaration', {
      p_id: Number(newId),
      p_ai_use: form.ai_use || null,
      p_ai_detail: form.ai_detail,
      p_tools_detail: form.tools_detail,
      p_contribution: form.contribution,
      p_sources_confirmed: Boolean(form.sources_confirmed),
    });
    if (declaration.error) throw declaration.error;
    // bản sửa: loại sửa + changelog
    if (load.isRevision) {
      const meta = await supabase.rpc('save_my_revision_meta', {
        p_id: Number(newId),
        p_bump: form.bump || null,
        p_changelog: form.changelog,
      });
      if (meta.error) throw meta.error;
    }
    const collab = await supabase.rpc('set_my_article_collaborators', {
      p_id: Number(newId),
      p_usernames: collaborators.map((item) => item.username),
    });
    if (collab.error) throw collab.error;
    if (editSeqRef.current === seq) {
      if (Array.isArray(collab.data)) setCollaborators(collab.data);
      setDirty(false);
      clearLocalDraft(userId, newId);
    }
    setAutosave({ kind: 'ok', at: Date.now() });
    return { newId };
  };

  // luôn gọi bản mới nhất của runSave, vì trong lúc xếp hàng người viết có thể đã gõ thêm
  const runSaveRef = useRef(runSave);
  runSaveRef.current = runSave;
  const save = async () => {
    while (savingRef.current) await savingRef.current.catch(() => {});
    const job = runSaveRef.current();
    savingRef.current = job;
    try {
      return await job;
    } finally {
      if (savingRef.current === job) savingRef.current = null;
    }
  };

  // lưu trên máy ngay khi ngừng gõ, để mất mạng hay lỡ đóng trang vẫn còn bài
  const snapshotRef = useRef(null);
  snapshotRef.current = { form, collaborators };
  useEffect(() => {
    if (!dirty || load.status !== 'ready') return undefined;
    const store = () => writeLocalDraft(userId, savedIdRef.current, snapshotRef.current);
    const timer = window.setTimeout(store, LOCAL_SAVE_MS);
    window.addEventListener('pagehide', store);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', store);
    };
  }, [dirty, form, collaborators, load.status, userId]);

  // tự lưu lên server mỗi 2 phút. Bài chưa có tiêu đề hay nội dung thì server không nhận, khi đó chỉ giữ trên máy
  const autosaveRef = useRef(() => {});
  autosaveRef.current = async () => {
    if (!dirty || load.status !== 'ready' || busy || savingRef.current) return;
    if (!form.title.trim() || !form.content.trim() || !topicValid) {
      setAutosave({ kind: 'local', at: Date.now() });
      return;
    }
    setAutosave((current) => ({ ...current, kind: 'saving' }));
    try {
      await save();
    } catch {
      setAutosave({ kind: 'error', at: Date.now() });
    }
  };
  useEffect(() => {
    const timer = window.setInterval(() => autosaveRef.current(), AUTOSAVE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const restoreDraft = () => {
    if (!recovery) return;
    setForm({ ...EMPTY, ...recovery.form });
    if (Array.isArray(recovery.collaborators)) setCollaborators(recovery.collaborators);
    setDirty(true);
    setRecovery(null);
  };
  const discardDraft = () => {
    clearLocalDraft(userId, savedIdRef.current);
    setRecovery(null);
  };

  // up ảnh cho bài chưa lưu lần nào: lưu nháp trước để có id (folder articles/<id>)
  const ensureSaved = async () => {
    if (savedIdRef.current) return savedIdRef.current;
    const { newId } = await save();
    return newId;
  };

  // chèn 1 khối (vd [hình ...]) thành đoạn riêng tại chỗ con trỏ trong ô nội dung
  const insertBlock = (snippet) => {
    const el = contentRef.current;
    const at = el && el.getSelection ? el.getSelection().start : form.content.length;
    setForm((current) => {
      const text = current.content;
      const before = text.slice(0, at).replace(/\s*$/, '');
      const after = text.slice(at).replace(/^\s*/, '');
      const content = [before, snippet, after].filter(Boolean).join('\n\n');
      return { ...current, content: content.slice(0, CONTENT_MAX) };
    });
    setDirty(true);
  };

  const handleSave = async () => {
    setBusy('save');
    setMessage({ kind: '', text: '' });
    try {
      await save();
      setMessage({ kind: 'ok', text: `Đã lưu nháp lúc ${clock()}.` });
    } catch (error) {
      setMessage({ kind: 'error', text: workflowError(error, 'Không lưu được. Bạn thử lại sau nha.') });
    } finally {
      setBusy('');
    }
  };

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setDirty(true);
  };

  const isTextLatexMode = load.status === 'ready' && tab === 'write' && mode === 'text';

  const latexAnalysis = useMemo(() => {
    if (!isTextLatexMode) return { contextMode: 'text', targetLabel: '', anchorPos: 0, items: [] };
    return analyzeLatexContext(form.content, caretPos);
  }, [isTextLatexMode, form.content, caretPos]);

  const analysisKey = latexAnalysis.items.length
    ? `${latexAnalysis.anchorPos}:${latexAnalysis.targetLabel}:${latexAnalysis.items[0].id}`
    : '';
  const popupVisible =
    isTextLatexMode &&
    recommendEnabled &&
    editorFocused &&
    !composingRef.current &&
    latexAnalysis.items.length > 0 &&
    dismissedKey !== analysisKey;

  useEffect(() => {
    setActiveIndex(0);
  }, [analysisKey]);

  const refreshPopupPosition = useCallback(() => {
    const el = contentRef.current;
    if (!el || !popupVisible || !el.getCaretCoords) return;
    const coords = el.getCaretCoords(latexAnalysis.anchorPos);
    const editorSize = el.getClientSize ? el.getClientSize() : { width: 600, height: 420 };
    setPopupLayout({ coords, editorSize });
  }, [popupVisible, latexAnalysis.anchorPos]);

  useEffect(() => {
    refreshPopupPosition();
  }, [refreshPopupPosition, form.content, caretPos]);

  const applyRecommendation = (item) => {
    if (!item) return;
    const text = form.content;
    const next = (text.slice(0, item.rangeStart) + item.replacement + text.slice(item.rangeEnd)).slice(0, CONTENT_MAX);
    let nextCaret = Math.min(item.caretPos, next.length);

    // Nếu vừa hoàn tất công thức (bọc $...$ hoặc nối đa thức ngay trước $ / $$ đóng), đưa con trỏ ra ngoài để hiện KaTeX ngay
    if (item.collapseOnApply) {
      const tail = next.slice(nextCaret);
      if (tail.startsWith('$') && !tail.startsWith('$$')) {
        nextCaret += 1;
      } else {
        const displayClose = /^[ \t]*\n?\$\$/.exec(tail);
        if (displayClose) nextCaret += displayClose[0].length;
      }
    }

    contentRef.current?.prepareSelection?.(nextCaret, nextCaret);
    setForm((current) => ({ ...current, content: next }));
    setDirty(true);
    setDismissedKey('');
    setCaretPos(nextCaret);
    window.requestAnimationFrame(() => {
      const el = contentRef.current;
      if (el?.setSelectionRange) {
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const handleQuickTool = (tool) => {
    const el = contentRef.current;
    const text = form.content;
    const sel = el?.getSelection ? el.getSelection() : { start: text.length, end: text.length };
    const start = sel.start;
    const end = sel.end;

    let inserted = '';
    let nextCaret = start;
    if (tool.wrap) {
      const [before, after] = tool.wrap;
      const selected = text.slice(start, end);
      inserted = `${before}${selected}${after}`;
      nextCaret = selected ? start + inserted.length : start + before.length;
    } else {
      inserted = tool.insert || '';
      nextCaret = start + inserted.length - (tool.caretBack || 0);
    }

    const next = (text.slice(0, start) + inserted + text.slice(end)).slice(0, CONTENT_MAX);
    const clampedCaret = Math.min(nextCaret, next.length);
    contentRef.current?.prepareSelection?.(clampedCaret, clampedCaret);
    setForm((current) => ({ ...current, content: next }));
    setDirty(true);
    setDismissedKey('');
    setCaretPos(clampedCaret);
    setEditorFocused(true);
    window.requestAnimationFrame(() => {
      const node = contentRef.current;
      if (node?.setSelectionRange) {
        node.setSelectionRange(clampedCaret, clampedCaret);
      }
    });
  };

  const handleTextareaKeyDown = (event) => {
    if (!popupVisible) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setDismissedKey(analysisKey);
    } else if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      applyRecommendation(latexAnalysis.items[activeIndex] || latexAnalysis.items[0]);
    }
  };

  const handleSubmit = async () => {
    const missing = missingDeclaration({ ...form, is_revision: load.isRevision });
    if (missing.length) {
      setMessage({ kind: 'error', text: `Còn thiếu trước khi gửi duyệt: ${missing.join(', ')}.` });
      return;
    }
    if (!window.confirm('Gửi bài cho ban duyệt? Trong lúc chờ duyệt bạn sẽ không sửa được (trừ khi rút lại).')) return;
    setBusy('submit');
    setMessage({ kind: '', text: '' });
    try {
      const { newId } = await save();
      const { error } = await supabase.rpc('submit_my_article', { p_id: Number(newId) });
      if (error) throw error;
      track('article_submitted');
      window.dispatchEvent(new Event('mathalgo:notifications-updated'));
      if (onSubmitted) onSubmitted(newId);
    } catch (error) {
      setMessage({ kind: 'error', text: workflowError(error, 'Không gửi được. Bạn thử lại sau nha.') });
      setBusy('');
    }
  };

  if (load.status === 'loading') return <div className={styles.notice}>Đang tải bài viết…</div>;
  if (load.status === 'error') {
    return (
      <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
        {load.errorText}
      </div>
    );
  }
  if (load.status === 'notfound') {
    return <div className={styles.notice}>Không tìm thấy bài này trong danh sách bài của bạn.</div>;
  }
  if (load.status === 'locked') {
    return (
      <div className={styles.notice}>
        <p>
          Bài này đang ở trạng thái <StatusBadge status={load.articleStatus} /> nên không sửa được.
        </p>
        <p>
          {load.articleStatus === 'pending'
            ? 'Muốn sửa thì quay lại danh sách và bấm “Rút lại để sửa”.'
            : 'Bài này đã bị rút nên không sửa được nữa.'}
        </p>
        <Link to="/articles/write">← Bài viết của tôi</Link>
      </div>
    );
  }

  const previewArticle = {
    id: savedIdRef.current || 'new',
    title: form.title || '(Chưa có tiêu đề)',
    topic: form.topic,
    abstract: form.abstract,
    ai_use: form.ai_use,
    ai_detail: form.ai_detail,
    tools_detail: form.tools_detail,
    contribution: form.contribution,
    author_name: authorName,
    collaborators,
    content: form.content || '(Chưa có nội dung)',
    created_at: new Date().toISOString(),
    view_count: 0,
  };
  const working = Boolean(busy);

  let saveText = 'Tự lưu mỗi 2 phút';
  if (autosave.kind === 'saving') saveText = 'Đang tự lưu…';
  else if (autosave.kind === 'error') saveText = `Tự lưu lúc ${clock(autosave.at)} không được, bài vẫn được giữ trên máy này`;
  else if (autosave.kind === 'local') saveText = 'Đang giữ trên máy này, có tiêu đề và nội dung thì mới lưu lên tài khoản';
  else if (dirty) saveText = autosave.at ? `Có thay đổi mới, lưu gần nhất lúc ${clock(autosave.at)}` : 'Có thay đổi chưa lưu, tự lưu mỗi 2 phút';
  else if (autosave.kind === 'ok') saveText = `Đã lưu lúc ${clock(autosave.at)}`;

  return (
    <div className={styles.editor}>
      {load.isRevision && (
        <div className={styles.revisionBanner}>
          Bạn đang soạn <strong>bản sửa</strong> cho bài đã đăng (đang đăng: <strong>v{load.currentVersion || '1.0.0'}</strong>).
          Người đọc vẫn thấy bản cũ cho tới khi bản sửa được duyệt. Bản cũ không bao giờ bị xoá, ai đã trích dẫn vẫn
          xem lại được.{' '}
          <Link to={articlePath(savedIdRef.current)}>Xem bản đang đăng</Link>
        </div>
      )}
      {load.articleStatus === 'returned' && (
        <div className={styles.returnedBanner}>
          Bài bị trả về. Bạn sửa theo góp ý bên dưới rồi bấm <strong>Gửi duyệt lại</strong> nha.
        </div>
      )}
      {recovery && (
        <div className={styles.recovery} role="status">
          <span>
            Máy này còn giữ bản bạn viết lúc <strong>{clock(recovery.at)}</strong> ngày{' '}
            <strong>{new Date(recovery.at).toLocaleDateString('vi-VN')}</strong> mà chưa lưu lên tài khoản.
          </span>
          <button type="button" className="button button--sm button--primary" onClick={restoreDraft}>
            Khôi phục
          </button>
          <button type="button" className="button button--sm button--secondary" onClick={discardDraft}>
            Bỏ bản đó
          </button>
        </div>
      )}
      <ReviewNotes notes={notes} />

      <label className={styles.field}>
        <span className={styles.label}>Tiêu đề</span>
        <input
          className={styles.input}
          type="text"
          value={form.title}
          maxLength={TITLE_MAX}
          onChange={update('title')}
          placeholder="Ví dụ: Độ phức tạp thuật toán và ký hiệu Big-O"
        />
        <span className={styles.counter}>
          {form.title.length}/{TITLE_MAX}
        </span>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Chủ đề</span>
        <select className={styles.input} value={topicValid ? form.topic : ''} onChange={update('topic')}>
          {!topicValid && (
            <option value="" disabled>
              Chọn chủ đề…
            </option>
          )}
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        {!topicValid && form.topic && (
          <span className={styles.fieldWarn}>
            Chủ đề cũ “{form.topic}” không còn dùng nữa. Bạn chọn lại một chủ đề ở trên rồi lưu nha.
          </span>
        )}
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Tóm tắt (abstract)</span>
        <textarea
          className={styles.input}
          rows={4}
          value={form.abstract}
          maxLength={ABSTRACT_MAX}
          onChange={update('abstract')}
          placeholder="3–5 câu: bài giải quyết vấn đề gì, cách tiếp cận, kết quả chính. Hiện ở danh sách bài viết và đầu bài. Bắt buộc khi gửi duyệt."
        />
        <span className={styles.counter}>
          {formatCount(form.abstract.length)}/{formatCount(ABSTRACT_MAX)}
        </span>
      </label>

      <div className={styles.field}>
        <div className={styles.tabs} role="tablist" aria-label="Nội dung">
          {[
            ['write', 'Viết'],
            ['preview', 'Xem trước'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={clsx(styles.tab, tab === key && styles.tabActive)}
              onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'write' && (
          <div className={styles.modeSwitch} role="radiogroup" aria-label="Cách viết">
            {[
              ['blocks', 'Block (dễ dùng)'],
              ['text', 'Chữ (cho người quen LaTeX)'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={mode === key}
                className={clsx(styles.modeButton, mode === key && styles.modeButtonOn)}
                onClick={() => switchMode(key)}>
                {label}
              </button>
            ))}
          </div>
        )}

        {tab === 'write' && mode === 'blocks' ? (
          <>
            <BlockEditor
              ref={blockEditorRef}
              value={form.content}
              onChange={(content) => {
                setForm((current) => ({ ...current, content }));
                setDirty(true);
              }}
              imageFolder={savedIdRef.current ? `articles/${savedIdRef.current}` : null}
              recommendEnabled={recommendEnabled}
              onToggleRecommend={toggleRecommend}
              liveMathEnabled={liveMathEnabled}
              onToggleLiveMath={toggleLiveMath}
            />
            <span className={styles.counter}>
              {formatCount(form.content.length)}/{formatCount(CONTENT_MAX)}
            </span>
            <EditorImages
              articleId={savedIdRef.current || null}
              content={form.content}
              ensureSaved={ensureSaved}
              onInsert={(snippet) => (blockEditorRef.current ? blockEditorRef.current.insert(snippet) : insertBlock(snippet))}
            />
          </>
        ) : tab === 'write' ? (
          <>
            <div className={styles.latexWorkspace}>
              <LatexToolbox
                recommendEnabled={recommendEnabled}
                onToggleRecommend={toggleRecommend}
                liveMathEnabled={liveMathEnabled}
                onToggleLiveMath={toggleLiveMath}
                contextMode={latexAnalysis.contextMode}
                onQuickTool={handleQuickTool}
              />
              <div className={styles.latexEditorBox}>
                <LiveMathEditor
                  ref={contentRef}
                  className={clsx(styles.input, styles.textarea)}
                  value={form.content}
                  maxLength={CONTENT_MAX}
                  liveMath={liveMathEnabled}
                  placeholder="Viết nội dung bài ở đây. Dòng trống để tách đoạn."
                  onChangeText={(nextContent, caret) => {
                    setForm((current) => ({ ...current, content: nextContent }));
                    setDirty(true);
                    setCaretPos(caret);
                  }}
                  onSelectionUpdate={(caret) => setCaretPos(caret)}
                  onKeyDown={handleTextareaKeyDown}
                  onFocus={() => setEditorFocused(true)}
                  onBlur={() => setEditorFocused(false)}
                  onScroll={refreshPopupPosition}
                  onCompositionStart={() => {
                    composingRef.current = true;
                  }}
                  onCompositionEnd={(caret) => {
                    composingRef.current = false;
                    setCaretPos(caret);
                  }}
                />
                {popupVisible && (
                  <LatexRecommendPopup
                    analysis={latexAnalysis}
                    coords={popupLayout.coords}
                    editorSize={popupLayout.editorSize}
                    activeIndex={activeIndex}
                    onSelect={applyRecommendation}
                    onDismiss={() => setDismissedKey(analysisKey)}
                  />
                )}
              </div>
            </div>
            <span className={styles.counter}>
              {formatCount(form.content.length)}/{formatCount(CONTENT_MAX)}
            </span>
            <EditorImages
              articleId={savedIdRef.current || null}
              content={form.content}
              ensureSaved={ensureSaved}
              onInsert={insertBlock}
            />
            <details className={styles.help}>
              <summary>Cách định dạng</summary>
              <ul>
                <li>
                  <code>## Mục</code>, <code>### Mục con</code> ở đầu dòng (tự vào Mục lục)
                </li>
                <li>
                  Chú thích bên lề: <code>câu văn[^1]</code>, rồi 1 dòng riêng <code>[^1]: nội dung chú thích</code>
                </li>
                <li>
                  Định lý / bổ đề…: dòng <code>::: theorem Tên {'{#nhan}'}</code>, nội dung, rồi dòng <code>:::</code> để đóng.
                  Loại: <code>definition</code> (Định nghĩa), <code>lemma</code> (Bổ đề), <code>theorem</code> (Định lý),{' '}
                  <code>corollary</code> (Hệ quả), <code>example</code> (Ví dụ), <code>remark</code> (Chú ý),{' '}
                  <code>proof</code> (Chứng minh, tự thêm ∎). Tự đánh số theo mục <code>##</code>: Định lý 3.1, 3.2…
                </li>
                <li>
                  Tham chiếu: gõ <code>@nhan</code> ở bất kỳ đâu, tự thành link “Định lý 3.1”
                </li>
                <li>
                  Code: dòng <code>```python</code>, các dòng code, rồi dòng <code>```</code>
                </li>
                <li>
                  <code>- gạch đầu dòng</code>
                </li>
                <li>
                  <code>**in đậm**</code>, <code>*in nghiêng*</code>
                </li>
                <li>
                  <code>[chữ hiện ra](https://link.com)</code> hoặc link trong web: <code>[Roadmap](/roadmap)</code>
                </li>
                <li>
                  Công thức: <code>$x^2$</code> trong dòng, <code>$$ \sum_{'{i=1}'}^n i $$</code> thành khối riêng
                </li>
                <li>
                  Ảnh: bấm <strong>Tải ảnh lên</strong> ở trên, dòng <code>[hình ten.webp | chú thích]</code> tự chèn vào
                </li>
                <li>Dòng trống giữa 2 đoạn văn để tách đoạn</li>
              </ul>
            </details>
          </>
        ) : (
          <div className={styles.preview}>
            <ArticleView article={previewArticle} />
          </div>
        )}
      </div>

      {load.isRevision && (
        <RevisionMetaForm
          currentVersion={load.currentVersion}
          bump={form.bump}
          changelog={form.changelog}
          onChange={setField}
        />
      )}

      <DeclarationForm form={form} onChange={setField} />

      <CollaboratorsField
        value={collaborators}
        disabled={working}
        onChange={(list) => {
          setCollaborators(list);
          setDirty(true);
        }}
      />

      {message.text && (
        <div role="status" className={clsx(styles.flash, message.kind === 'error' && styles.flashError)}>
          {message.text}
        </div>
      )}

      <div className={styles.editorActions}>
        <Link className="button button--link" to="/articles/write">
          ← Bài viết của tôi
        </Link>
        <span className={clsx(styles.saveState, autosave.kind === 'error' && styles.saveStateError)} aria-live="polite">
          {saveText}
        </span>
        <button type="button" className="button button--secondary" disabled={working} onClick={handleSave}>
          {busy === 'save' ? 'Đang lưu…' : 'Lưu nháp'}
        </button>
        <button type="button" className="button button--primary" disabled={working} onClick={handleSubmit}>
          {busy === 'submit'
            ? 'Đang gửi…'
            : load.articleStatus === 'returned'
              ? 'Gửi duyệt lại'
              : load.isRevision
                ? 'Gửi duyệt bản sửa'
                : 'Gửi duyệt'}
        </button>
      </div>
    </div>
  );
}
