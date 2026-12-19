import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import Avatar from '../Profile/Avatar';
import TopicBadge from '../Articles/TopicBadge';
import styles from './styles.module.css';

const COUNT = 3;

function Skeleton() {
  return (
    <ul className={styles.newestList} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <li key={i} className={styles.newestItem}>
          <div className={styles.newestRow}>
            <span className={styles.newestAvatar} style={{ backgroundColor: 'var(--ma-line)' }} />
            <span className={styles.skeleton} />
          </div>
        </li>
      ))}
    </ul>
  );
}

// home hero: 3 newest articles (tiêu đề "Vừa đăng" để kg trùng mục "Bài viết mới" giữa trang, LatestArticles.js)
export default function NewestArticles() {
  // status: 'loading' | 'ready' | 'hidden'
  const [state, setState] = useState({ status: 'loading', articles: [] });

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'hidden', articles: [] });
      return undefined;
    }
    let active = true;

    (async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('id, title, author_name, topic, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(COUNT);
      const articles = error ? [] : await attachAuthorUsernames(data || []);
      if (!active) return;
      setState(error ? { status: 'hidden', articles: [] } : { status: 'ready', articles });
    })();

    return () => {
      active = false;
    };
  }, []);

  if (state.status === 'hidden') return null;

  return (
    <section className={styles.newest} aria-labelledby="newest-articles-title">
      <div className={styles.newestHead}>
        <h2 id="newest-articles-title" className={styles.newestTitle}>
          Vừa đăng
        </h2>
        <Link className={styles.newestAll} to="/articles">
          Tất cả →
        </Link>
      </div>

      {state.status === 'loading' && <Skeleton />}

      {state.status === 'ready' && state.articles.length === 0 && (
        <p className={styles.newestEmpty}>Chưa có bài viết nào.</p>
      )}

      {state.status === 'ready' && state.articles.length > 0 && (
        <ul className={styles.newestList}>
          {state.articles.map((article) => {
            const posted = formatPostedAt(article.created_at);
            return (
              <li key={article.id} className={styles.newestItem}>
                <Link className={styles.newestRow} to={articlePath(article.id)}>
                  <Avatar
                    src={article.author_avatar}
                    name={article.author_name}
                    size={36}
                    className={styles.newestAvatar}
                  />
                  <span className={styles.newestMain}>
                    <span className={styles.newestTop}>
                      <TopicBadge topic={article.topic} />
                      <time className={styles.newestTime} dateTime={posted.iso}>
                        {posted.time} · {posted.date}
                      </time>
                    </span>
                    <span className={styles.newestHeadline}>{article.title}</span>
                    <span className={styles.newestAuthor}>bởi {article.author_name}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
