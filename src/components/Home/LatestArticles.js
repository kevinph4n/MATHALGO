import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import { articlePath, formatPostedAt } from '../../lib/articleFormat';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import Avatar from '../Profile/Avatar';
import TopicBadge from '../Articles/TopicBadge';
import MathText from '../Articles/MathText';
import styles from './latest.module.css';

const COUNT = 6;

function SkeletonCards() {
  return (
    <ul className={styles.grid} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <li key={i} className={`${styles.card} ${styles.cardSkeleton}`}>
          <span className={styles.skeletonLine} style={{ width: '40%' }} />
          <span className={styles.skeletonLine} style={{ width: '90%', height: '1.1rem' }} />
          <span className={styles.skeletonLine} style={{ width: '100%' }} />
          <span className={styles.skeletonLine} style={{ width: '75%' }} />
        </li>
      ))}
    </ul>
  );
}

// trang chủ, giữa trang: 6 bài mới nhất dạng thẻ (tiêu đề + tóm tắt)
// cả thẻ bấm được: link ở tiêu đề phủ lên cả thẻ (::after), tóm tắt nằm ngoài link -> kg lồng <a> trong <a>
export default function LatestArticles() {
  // status: 'loading' | 'ready' | 'error'
  const [state, setState] = useState({ status: 'loading', articles: [] });

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'error', articles: [] });
      return undefined;
    }
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('id, title, author_name, topic, abstract, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(COUNT);
      const articles = error ? [] : await attachAuthorUsernames(data || []);
      if (!active) return;
      setState(error ? { status: 'error', articles: [] } : { status: 'ready', articles });
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby="latest-articles-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <div className={styles.kicker}>[ bài viết ]</div>
            <h2 id="latest-articles-title" className={styles.title}>
              Bài viết mới
            </h2>
          </div>
          <Link to="/articles" className={styles.all}>
            Xem tất cả →
          </Link>
        </div>
        <div className={styles.intro}>
          <p>
            Viết blog học thuật cho thấy người viết có tư duy chặt chẽ, tự đọc hiểu được paper gốc và truyền tải kiến
            thức khoa học một cách rõ ràng.
          </p>
          <p>
            MathAlgo muốn tạo ra một môi trường viết chuyên nghiệp và chủ động cho các thành viên, nơi các bạn đi những
            bước đầu tiên trên con đường nghiên cứu.
          </p>
        </div>

        {state.status === 'loading' && <SkeletonCards />}

        {state.status === 'error' && (
          <p className={styles.notice}>
            Chưa tải được bài viết. <Link to="/articles">Xem trang Bài viết →</Link>
          </p>
        )}

        {state.status === 'ready' && state.articles.length === 0 && (
          <p className={styles.notice}>Chưa có bài viết nào. Bạn viết bài đầu tiên nhé!</p>
        )}

        {state.status === 'ready' && state.articles.length > 0 && (
          <ul className={styles.grid}>
            {state.articles.map((article) => {
              const posted = formatPostedAt(article.created_at);
              return (
                <li key={article.id} className={styles.card}>
                  <span className={styles.cardTop}>
                    <TopicBadge topic={article.topic} />
                    <time className={styles.cardDate} dateTime={posted.iso}>
                      {posted.date}
                    </time>
                  </span>
                  <Link to={articlePath(article.id)} className={styles.cardTitle}>
                    {article.title}
                  </Link>
                  {article.abstract && (
                    <div className={styles.cardAbstract}>
                      <MathText text={article.abstract} sidenotes={false} xrefs={false} />
                    </div>
                  )}
                  <span className={styles.cardAuthor}>
                    <Avatar src={article.author_avatar} name={article.author_name} size={26} />
                    {article.author_name}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className={styles.footer}>
          <Link to="/articles/write" className={styles.write}>
            ✎ Viết bài của bạn
          </Link>
        </div>
      </div>
    </section>
  );
}
