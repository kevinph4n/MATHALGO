import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { track } from '../../lib/analytics';
import { articlePath, formatCount, formatPostedAt } from '../../lib/articleFormat';
import useAuthSession from '../Auth/useAuthSession';
import Avatar from '../Profile/Avatar';
import AuthorName from './AuthorName';
import styles from './styles.module.css';

const SITE = 'https://www.mathalgo.com';
const COMMENT_MAX = 2000;

const REACTIONS = [
  { key: 'like', label: 'Thích', className: 'reactLike' },
  { key: 'love', label: 'Tim', className: 'reactLove' },
  { key: 'celebrate', label: 'Celebrate', className: 'reactCelebrate' },
];

function ReactionIcon({ kind, active }) {
  if (kind === 'like') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10v11" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
      </svg>
    );
  }
  if (kind === 'love') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.59 13.51 6.83 3.98" />
      <path d="m15.41 6.51-6.82 3.98" />
    </svg>
  );
}

const EMPTY_REACTIONS = { like: 0, love: 0, celebrate: 0 };

/**
 * Tải + đồng bộ reaction (Thích / Tim / Celebrate) và bình luận của 1 bài viết đã đăng.
 */
export function useArticleEngagement(articleId, enabled) {
  const { session, ready } = useAuthSession();
  const [state, setState] = useState({
    loaded: false,
    reactions: EMPTY_REACTIONS,
    myReaction: null,
    commentCount: 0,
    comments: [],
  });
  const [reactionBusy, setReactionBusy] = useState(false);
  const [commentBusy, setCommentBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!enabled || !supabase || !ready || !articleId) return undefined;
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('get_article_engagement', {
        p_article_id: Number(articleId),
      });
      if (!active || error || !data) return;
      setState({
        loaded: true,
        reactions: {
          like: Number(data.reactions?.like) || 0,
          love: Number(data.reactions?.love) || 0,
          celebrate: Number(data.reactions?.celebrate) || 0,
        },
        myReaction: data.my_reaction || null,
        commentCount: Number(data.comment_count) || 0,
        comments: Array.isArray(data.comments) ? data.comments : [],
      });
    })();
    return () => {
      active = false;
    };
  }, [articleId, enabled, ready, session?.user?.id]);

  const toggleReaction = useCallback(
    async (kind) => {
      if (!supabase || !session || reactionBusy) return;
      setErrorText('');
      const prev = { reactions: state.reactions, myReaction: state.myReaction };

      // Cập nhật lạc quan trên UI trước khi RPC trả về
      const nextReactions = { ...state.reactions };
      if (state.myReaction && typeof nextReactions[state.myReaction] === 'number') {
        nextReactions[state.myReaction] = Math.max(0, nextReactions[state.myReaction] - 1);
      }
      const nextMine = state.myReaction === kind ? null : kind;
      if (nextMine) nextReactions[nextMine] = (nextReactions[nextMine] || 0) + 1;
      setState((cur) => ({ ...cur, reactions: nextReactions, myReaction: nextMine }));
      setReactionBusy(true);

      const { data, error } = await supabase.rpc('toggle_article_reaction', {
        p_article_id: Number(articleId),
        p_reaction: kind,
      });
      setReactionBusy(false);

      if (error || !data) {
        setState((cur) => ({ ...cur, reactions: prev.reactions, myReaction: prev.myReaction }));
        setErrorText('Không lưu được reaction. Bạn thử lại sau nha.');
        return;
      }

      setState((cur) => ({
        ...cur,
        myReaction: data.my_reaction || null,
        reactions: {
          like: Number(data.reactions?.like) || 0,
          love: Number(data.reactions?.love) || 0,
          celebrate: Number(data.reactions?.celebrate) || 0,
        },
      }));
      if (data.my_reaction) track('article_reacted', { reaction: data.my_reaction });
    },
    [articleId, session, reactionBusy, state.reactions, state.myReaction],
  );

  const addComment = useCallback(
    async (body, parentId = null) => {
      const clean = String(body ?? '').trim();
      if (!supabase || !session || !clean || commentBusy) return false;
      setCommentBusy(true);
      setErrorText('');
      const { data, error } = await supabase.rpc('add_article_comment', {
        p_article_id: Number(articleId),
        p_body: clean,
        p_parent_id: parentId ? Number(parentId) : null,
      });
      setCommentBusy(false);

      if (error || !data || !data.comment) {
        const msg = String(error?.message || '');
        setErrorText(
          msg.includes('comment_rate_limit')
            ? 'Bạn gửi hơi nhanh, đợi vài giây rồi thử lại nha.'
            : 'Không gửi được bình luận. Bạn thử lại sau nha.',
        );
        return false;
      }

      setState((cur) => ({
        ...cur,
        comments: [data.comment, ...cur.comments],
        commentCount: Number(data.comment_count) || cur.commentCount + 1,
      }));
      track('article_commented', { reply: Boolean(parentId) });
      return true;
    },
    [articleId, session, commentBusy],
  );

  const deleteComment = useCallback(
    async (commentId) => {
      if (!supabase || !session || commentBusy) return;
      if (!window.confirm('Xoá bình luận này (và các phản hồi bên dưới nếu có)?')) return;
      setCommentBusy(true);
      setErrorText('');
      const { data, error } = await supabase.rpc('delete_article_comment', {
        p_comment_id: Number(commentId),
      });
      setCommentBusy(false);

      if (error || !data?.deleted) {
        setErrorText('Không xoá được bình luận này.');
        return;
      }

      setState((cur) => {
        const removed = new Set([commentId]);
        let changed = true;
        while (changed) {
          changed = false;
          for (const c of cur.comments) {
            if (c.parent_id && removed.has(c.parent_id) && !removed.has(c.id)) {
              removed.add(c.id);
              changed = true;
            }
          }
        }
        return {
          ...cur,
          comments: cur.comments.filter((c) => !removed.has(c.id)),
          commentCount: typeof data.comment_count === 'number' ? data.comment_count : Math.max(0, cur.commentCount - removed.size),
        };
      });
    },
    [session, commentBusy],
  );

  return {
    ...state,
    session,
    reactionBusy,
    commentBusy,
    errorText,
    clearError: () => setErrorText(''),
    toggleReaction,
    addComment,
    deleteComment,
  };
}

/**
 * Nút chia sẻ bài viết: copy link, Facebook, LinkedIn, X, hoặc Share gốc trên thiết bị.
 */
function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M12 12v6" />
      <path d="m9 15 3 3 3-3" />
    </svg>
  );
}

function ShareControl({ articleId, title, version = '', compact = false }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);
  const shareUrl = `${SITE}${articlePath(articleId, version)}`;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      track('article_shared', { via: 'copy' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Sao chép link bài viết:', shareUrl);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url: shareUrl });
      track('article_shared', { via: 'native' });
      setOpen(false);
    } catch {
      // người dùng huỷ chia sẻ
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title || 'Bài viết trên MathAlgo');
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div className={styles.shareWrap} ref={wrapRef}>
      <button
        type="button"
        className={clsx(styles.engageBtn, compact && styles.engageBtnCompact)}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((cur) => !cur)}>
        <ShareIcon />
        <span>{copied ? 'Đã chép link!' : 'Chia sẻ'}</span>
      </button>

      {open && (
        <div className={styles.shareMenu} role="menu" aria-label="Chia sẻ bài viết">
          <button type="button" role="menuitem" className={styles.shareItem} onClick={copyLink}>
            {copied ? '✓ Đã sao chép link' : 'Sao chép đường dẫn'}
          </button>
          <a
            role="menuitem"
            className={styles.shareItem}
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track('article_shared', { via: 'facebook' });
              setOpen(false);
            }}>
            Chia sẻ lên Facebook
          </a>
          <a
            role="menuitem"
            className={styles.shareItem}
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track('article_shared', { via: 'linkedin' });
              setOpen(false);
            }}>
            Chia sẻ lên LinkedIn
          </a>
          <a
            role="menuitem"
            className={styles.shareItem}
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track('article_shared', { via: 'x' });
              setOpen(false);
            }}>
            Chia sẻ lên X
          </a>
          {canNativeShare && (
            <button type="button" role="menuitem" className={styles.shareItem} onClick={nativeShare}>
              Chia sẻ khác…
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Thanh tương tác bài viết: Thích / Tim / Celebrate (kiểu LinkedIn) + nút mở Bình luận + Chia sẻ.
 */
export function ArticleEngageBar({
  articleId,
  title,
  version = '',
  engagement,
  onOpenComments,
  onPdf = null,
  pdfBusy = false,
  compact = false,
}) {
  const loginTo = `/login?next=${encodeURIComponent(articlePath(articleId, version))}`;
  const { reactions, myReaction, commentCount, session, reactionBusy, errorText, toggleReaction } = engagement;

  return (
    <div className={clsx(styles.engageWrap, compact && styles.engageWrapCompact)}>
      <div className={styles.engageBar} role="group" aria-label="Tương tác bài viết">
        <div className={styles.reactGroup}>
          {REACTIONS.map((item) => {
            const count = reactions[item.key] || 0;
            const active = myReaction === item.key;
            const btnClass = clsx(
              styles.engageBtn,
              compact && styles.engageBtnCompact,
              styles[item.className],
              active && styles.engageBtnActive,
            );
            const inner = (
              <>
                <ReactionIcon kind={item.key} active={active} />
                {!compact && <span>{item.label}</span>}
                {(count > 0 || compact) && <span className={styles.engageCount}>{formatCount(count)}</span>}
              </>
            );
            if (!session) {
              return (
                <Link
                  key={item.key}
                  className={btnClass}
                  to={loginTo}
                  title={`Đăng nhập để ${item.label.toLowerCase()} bài viết`}
                  aria-label={`${item.label} (${count})`}>
                  {inner}
                </Link>
              );
            }
            return (
              <button
                key={item.key}
                type="button"
                className={btnClass}
                aria-pressed={active}
                title={item.label}
                aria-label={`${item.label} (${count})`}
                disabled={reactionBusy}
                onClick={() => toggleReaction(item.key)}>
                {inner}
              </button>
            );
          })}
        </div>

        <div className={styles.engageActions}>
          <button
            type="button"
            className={clsx(styles.engageBtn, compact && styles.engageBtnCompact)}
            onClick={onOpenComments}>
            <CommentIcon />
            <span>Bình luận</span>
            <span className={styles.engageCount}>{formatCount(commentCount)}</span>
          </button>

          {onPdf && (
            <button
              type="button"
              className={clsx(styles.engageBtn, compact && styles.engageBtnCompact)}
              title="Lưu bài này thành PDF"
              disabled={pdfBusy}
              onClick={onPdf}>
              <PdfIcon />
              <span>{pdfBusy ? 'Đang dàn trang...' : 'PDF'}</span>
            </button>
          )}

          <ShareControl articleId={articleId} title={title} version={version} compact={compact} />
        </div>
      </div>

      {!compact && errorText && (
        <div role="alert" className={styles.engageError}>
          {errorText}
        </div>
      )}
    </div>
  );
}

// Gom danh sách bình luận phẳng thành cây (gốc mới nhất trên cùng; reply mốc nối theo thứ tự thời gian)
function buildCommentTree(comments) {
  const byId = new Map();
  for (const c of comments || []) {
    byId.set(c.id, { ...c, replies: [] });
  }
  const roots = [];
  for (const node of byId.values()) {
    const parent = node.parent_id ? byId.get(node.parent_id) : null;
    if (parent) {
      node.replyToName = parent.author_name;
      parent.replies.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortAsc = (list) => {
    list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at) || a.id - b.id);
    for (const item of list) sortAsc(item.replies);
  };
  roots.sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);
  for (const r of roots) sortAsc(r.replies);
  return roots;
}

function CommentNode({
  comment,
  depth = 0,
  session,
  commentBusy,
  replyTarget,
  replyDraft,
  onReplyDraftChange,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onDelete,
  highlightId,
}) {
  const at = formatPostedAt(comment.created_at);
  const isReplyingHere = replyTarget === comment.id;
  const isHighlighted = highlightId === comment.id;

  return (
    <li className={clsx(styles.commentThreadNode, depth > 0 && styles.commentReplyNode)}>
      <div id={`comment-${comment.id}`} className={clsx(styles.commentItem, isHighlighted && styles.commentHighlight)}>
        <div className={styles.commentItemHead}>
          <Avatar src={comment.author_avatar} name={comment.author_name} size={depth > 0 ? 26 : 30} />
          <div className={styles.commentMeta}>
            <div className={styles.commentAuthorRow}>
              <AuthorName name={comment.author_name} username={comment.author_username} />
              {comment.is_article_author && <span className={styles.commentAuthorTag}>Tác giả</span>}
              {depth >= 2 && comment.replyToName && (
                <span className={styles.commentReplyTo}>↳ {comment.replyToName}</span>
              )}
            </div>
            <time className={styles.commentTime} dateTime={at.iso}>
              {at.time ? `${at.time} · ${at.date}` : at.date}
            </time>
          </div>
        </div>

        <p className={styles.commentText}>{comment.body}</p>

        <div className={styles.commentItemActions}>
          {session && (
            <button
              type="button"
              className={styles.commentActionBtn}
              onClick={() => (isReplyingHere ? onCancelReply() : onStartReply(comment))}>
              {isReplyingHere ? 'Đóng trả lời' : 'Trả lời'}
            </button>
          )}
          {comment.can_delete && (
            <button
              type="button"
              className={clsx(styles.commentActionBtn, styles.commentDelete)}
              disabled={commentBusy}
              onClick={() => onDelete(comment.id)}>
              Xoá
            </button>
          )}
        </div>
      </div>

      {isReplyingHere && (
        <form className={styles.commentReplyForm} onSubmit={onSubmitReply}>
          <textarea
            className={styles.commentInput}
            rows={2}
            maxLength={COMMENT_MAX}
            autoFocus
            value={replyDraft}
            onChange={(e) => onReplyDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && replyDraft.trim()) {
                onSubmitReply(e);
              }
            }}
            placeholder={`Trả lời ${comment.author_name}…`}
            aria-label={`Trả lời ${comment.author_name}`}
          />
          <div className={styles.commentFormFoot}>
            <span className={styles.commentCounter}>
              {replyDraft.length}/{COMMENT_MAX}
            </span>
            <div className={styles.commentReplyBtns}>
              <button type="button" className={styles.commentCancelBtn} onClick={onCancelReply}>
                Huỷ
              </button>
              <button
                type="submit"
                className="button button--primary button--sm"
                disabled={commentBusy || !replyDraft.trim()}>
                {commentBusy ? 'Đang gửi…' : 'Trả lời'}
              </button>
            </div>
          </div>
        </form>
      )}

      {comment.replies.length > 0 && (
        <ul className={clsx(styles.commentReplies, depth >= 1 && styles.commentRepliesFlat)}>
          {comment.replies.map((child) => (
            <CommentNode
              key={child.id}
              comment={child}
              depth={depth + 1}
              session={session}
              commentBusy={commentBusy}
              replyTarget={replyTarget}
              replyDraft={replyDraft}
              onReplyDraftChange={onReplyDraftChange}
              onStartReply={onStartReply}
              onCancelReply={onCancelReply}
              onSubmitReply={onSubmitReply}
              onDelete={onDelete}
              highlightId={highlightId}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Khung bình luận trượt ra bên phải màn hình đọc bài (hỗ trợ reply mốc nối xuống).
 */
export function CommentDrawer({ open, onClose, articleId, version = '', engagement, highlightCommentId = null }) {
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const inputRef = useRef(null);
  const { comments, commentCount, session, commentBusy, errorText, addComment, deleteComment } = engagement;
  const loginTo = `/login?next=${encodeURIComponent(articlePath(articleId, version))}`;
  const tree = useMemo(() => buildCommentTree(comments), [comments]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    if (highlightCommentId) {
      window.requestAnimationFrame(() => {
        document.getElementById(`comment-${highlightCommentId}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    } else {
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, highlightCommentId, comments.length]);

  if (!open) return null;

  const submit = async (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const ok = await addComment(draft, null);
    if (ok) setDraft('');
  };

  const submitReply = async (event) => {
    event.preventDefault();
    if (!replyTarget || !replyDraft.trim()) return;
    const ok = await addComment(replyDraft, replyTarget);
    if (ok) {
      setReplyTarget(null);
      setReplyDraft('');
    }
  };

  return (
    <>
      <div className={styles.commentBackdrop} onClick={onClose} aria-hidden="true" />
      <aside className={styles.commentDrawer} role="dialog" aria-label="Bình luận bài viết">
        <div className={styles.commentHeader}>
          <h2 className={styles.commentTitle}>
            Bình luận <span className={styles.commentBadge}>{formatCount(commentCount)}</span>
          </h2>
          <button type="button" className={styles.commentClose} onClick={onClose} aria-label="Đóng bình luận" title="Đóng (Esc)">
            ×
          </button>
        </div>

        <div className={styles.commentBody}>
          {session ? (
            <form className={styles.commentForm} onSubmit={submit}>
              <textarea
                ref={inputRef}
                className={styles.commentInput}
                rows={3}
                maxLength={COMMENT_MAX}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && draft.trim()) {
                    submit(e);
                  }
                }}
                placeholder="Viết bình luận hoặc trao đổi về bài viết…"
                aria-label="Nội dung bình luận"
              />
              <div className={styles.commentFormFoot}>
                <span className={styles.commentCounter}>
                  {draft.length}/{COMMENT_MAX}
                </span>
                <button
                  type="submit"
                  className="button button--primary button--sm"
                  disabled={commentBusy || !draft.trim()}>
                  {commentBusy ? 'Đang gửi…' : 'Gửi bình luận'}
                </button>
              </div>
            </form>
          ) : (
            <div className={styles.commentLoginBox}>
              <p>Đăng nhập để tham gia bình luận và thảo luận cùng tác giả.</p>
              <Link className="button button--primary button--sm" to={loginTo}>
                Đăng nhập để bình luận
              </Link>
            </div>
          )}

          {errorText && (
            <div role="alert" className={styles.engageError}>
              {errorText}
            </div>
          )}

          {tree.length === 0 ? (
            <p className={styles.commentEmpty}>Chưa có bình luận nào. Hãy là người đầu tiên trao đổi nha!</p>
          ) : (
            <ul className={styles.commentList}>
              {tree.map((c) => (
                <CommentNode
                  key={c.id}
                  comment={c}
                  depth={0}
                  session={session}
                  commentBusy={commentBusy}
                  replyTarget={replyTarget}
                  replyDraft={replyDraft}
                  onReplyDraftChange={setReplyDraft}
                  onStartReply={(target) => {
                    setReplyTarget(target.id);
                    setReplyDraft('');
                  }}
                  onCancelReply={() => {
                    setReplyTarget(null);
                    setReplyDraft('');
                  }}
                  onSubmitReply={submitReply}
                  onDelete={deleteComment}
                  highlightId={highlightCommentId}
                />
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
