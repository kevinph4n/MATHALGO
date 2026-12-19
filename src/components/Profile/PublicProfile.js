import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import { articlePath, formatCount, formatDay, formatMonthYear, formatPostedAt, topicLabel } from '../../lib/articleFormat';
import { withDevDetail } from '../../lib/devError';
import useAuthSession from '../Auth/useAuthSession';
import useMyProfile from './useMyProfile';
import AbstractPreview from './AbstractPreview';
import Avatar from './Avatar';
import Badges from './Badges';
import Markdown from '../Markdown';
import styles from './styles.module.css';

const ROLE_LABELS = { owner: 'Chủ dự án', 'co-owner': 'Đồng chủ dự án', member: 'Thành viên' };

function Stat({ value, label }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{formatCount(value)}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

// 1 bài trong mục Đóng góp / Cộng tác, kiểu arXiv: tiêu đề, chủ đề, tóm tắt, ngày được duyệt
// created_at của bài là lúc bài được duyệt lần đầu (xem review_article)
function ArticleItem({ article, withAuthor = false }) {
  const approved = formatPostedAt(article.created_at);
  return (
    <li className={clsx(styles.listItem, styles.articleItem)}>
      <Link to={articlePath(article.id)} className={styles.itemTitle}>{article.title}</Link>
      {(article.topic || withAuthor) && (
        <div className={styles.itemMeta}>
          {article.topic && <span className={styles.chip}>{topicLabel(article.topic)}</span>}
          {withAuthor && (
            <span className={styles.role}>
              Cùng{' '}
              {article.author_username ? (
                <Link to={`/${article.author_username}`}>{article.author_name}</Link>
              ) : (
                article.author_name
              )}
            </span>
          )}
        </div>
      )}
      <AbstractPreview text={article.abstract} />
      {approved.date && (
        <div className={styles.approvedAt}>
          <strong>Được duyệt vào:</strong>{' '}
          <time dateTime={approved.iso}>
            {approved.time} · {approved.longDate}
          </time>
        </div>
      )}
    </li>
  );
}

// public profile page: mathalgo.com/<username>
export default function PublicProfile({ username }) {
  const { session } = useAuthSession();
  const { profile: me } = useMyProfile(session?.user?.id);
  const [state, setState] = useState({ status: 'loading', data: null, errorText: '' });
  const [badges, setBadges] = useState(null);

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', data: null, errorText: '' });
      return undefined;
    }
    let active = true;
    setState({ status: 'loading', data: null, errorText: '' });

    (async () => {
      const [{ data, error }, badgeResult] = await Promise.all([
        supabase.rpc('get_public_profile', { p_username: username }),
        supabase.rpc('get_profile_badges', { p_username: username }),
      ]);
      if (!active) return;
      // badges are optional: if roles.sql is not run yet the profile still loads
      setBadges(badgeResult.error ? null : badgeResult.data);
      if (error) {
        setState({ status: 'error', data: null, errorText: withDevDetail('Không tải được trang cá nhân này. Bạn thử lại sau nha.', error) });
      } else if (!data) {
        setState({ status: 'notfound', data: null, errorText: '' });
      } else {
        setState({ status: 'ready', data, errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, [username]);

  const { status, data, errorText } = state;
  const isOwner = Boolean(me && me.username && me.username === username);

  if (status === 'loading') return <div className={styles.notice}>Đang tải trang cá nhân...</div>;
  if (status === 'unconfigured') {
    return <div className={clsx(styles.notice, styles.noticeError)}>Trang web chưa được cấu hình (thiếu biến môi trường Supabase).</div>;
  }
  if (status === 'error') return <div role="alert" className={clsx(styles.notice, styles.noticeError)}>{errorText}</div>;
  if (status === 'notfound') {
    return (
      <div className={styles.notice}>
        <h1 className={styles.notFoundTitle}>Không tìm thấy người dùng</h1>
        <p>MathAlgo không có thành viên nào tên <strong>@{username}</strong>.</p>
        <Link className="button button--primary" to="/">Về trang chủ</Link>
      </div>
    );
  }

  const displayName = data.name || data.username || username;
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const articles = Array.isArray(data.articles) ? data.articles : [];
  const collaborations = Array.isArray(data.collaborations) ? data.collaborations : [];

  return (
    <div className={styles.profile}>
      <aside className={styles.sidebar}>
        <Avatar src={data.avatar_url} name={displayName} size={160} className={styles.bigAvatar} />
        <h1 className={styles.name}>{displayName}</h1>
        <div className={styles.handle}>@{data.username || username}</div>
        <Badges roles={badges?.roles} articlesCount={badges ? badges.articles_count : data.contributions_count} />
        {data.bio && <Markdown text={data.bio} className={styles.bio} />}
        {(data.education_degree || data.education_school) && (
          <div className={styles.education}>
            {[data.education_degree, data.education_school].filter(Boolean).join(' · ')}
          </div>
        )}
        {data.joined_at && <div className={styles.joined}>Tham gia từ {formatMonthYear(data.joined_at)}</div>}
        {isOwner && (
          <Link className={clsx('button button--secondary button--sm', styles.editButton)} to="/profile">
            Sửa trang cá nhân
          </Link>
        )}
      </aside>

      <section className={styles.main}>
        <div className={clsx(styles.stats, data.collaborations_count > 0 && styles.statsThree)}>
          <Stat value={data.contributions_count} label="Đóng góp" />
          {data.collaborations_count > 0 && <Stat value={data.collaborations_count} label="Cộng tác" />}
          <Stat value={data.projects_count} label="Dự án" />
        </div>

        <h2 className={styles.sectionTitle}>Dự án</h2>
        {projects.length === 0 ? (
          <p className={styles.empty}>Chưa có dự án nào trên MathAlgo.</p>
        ) : (
          <ul className={styles.list}>
            {projects.map((project) => (
              <li key={project.id} className={styles.listItem}>
                <div className={styles.itemMain}>
                  <Link to="/projects" className={styles.itemTitle}>{project.title}</Link>
                  <div className={styles.itemMeta}>
                    {project.level && <span className={styles.chip}>{project.level}</span>}
                    {project.tag_label && <span className={styles.chip}>{project.tag_label}</span>}
                    <span className={styles.role}>{ROLE_LABELS[project.role] || project.role}</span>
                  </div>
                </div>
                <div className={styles.itemSide}>
                  {project.finished_on && <span className={styles.date}>{formatDay(project.finished_on)}</span>}
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noopener noreferrer" className={styles.extLink}>
                      GitHub
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Đóng góp</h2>
          {/* mở cây đóng góp */}
          <Link className={styles.treeButton} to={`/${data.username || username}?view=tree`}>
            Cây đóng góp
          </Link>
        </div>
        {articles.length === 0 ? (
          <p className={styles.empty}>Chưa đăng bài viết nào.</p>
        ) : (
          <ul className={styles.list}>
            {articles.map((article) => (
              <ArticleItem key={article.id} article={article} />
            ))}
          </ul>
        )}

        {collaborations.length > 0 && (
          <>
            <h2 className={styles.sectionTitle}>Cộng tác</h2>
            <ul className={styles.list}>
              {collaborations.map((article) => (
                <ArticleItem key={article.id} article={article} withAuthor />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
