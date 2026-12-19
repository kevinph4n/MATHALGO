import React, { useMemo } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { articlePath, formatPostedAt } from '../../../lib/articleFormat';
import styles from '../styles.module.css';

// /articles/archive: mọi bài đã đăng, nhóm theo tháng đăng lần đầu, toàn link HTML thường
// (máy tìm kiếm lần ra từng bài kg cần JS; sau này làm "ra theo số" cũng dựa trên trang này)
export default function ArticleArchiveRoute({ list }) {
  const groups = useMemo(() => {
    const byMonth = new Map();
    const sorted = [...((list && list.articles) || [])].sort((a, b) =>
      String(b.first_published_at || b.created_at).localeCompare(String(a.first_published_at || a.created_at)),
    );
    for (const article of sorted) {
      const at = formatPostedAt(article.first_published_at || article.created_at);
      const [, month, year] = at.date.split('/');
      const key = `${year}-${month}`;
      if (!byMonth.has(key)) byMonth.set(key, { key, label: `Tháng ${Number(month)}, ${year}`, items: [] });
      byMonth.get(key).items.push({ ...article, date: at.date, iso: at.iso });
    }
    return [...byMonth.values()];
  }, [list]);

  return (
    <Layout title="Lưu trữ bài viết" description="Tất cả bài viết đã đăng trên MathAlgo, theo tháng">
      <main className={styles.page}>
        <Link className={styles.back} to="/articles">
          ← Tất cả bài viết
        </Link>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Lưu trữ bài viết</h1>
        </header>
        {groups.length === 0 && <div className={styles.notice}>Chưa có bài viết nào.</div>}
        {groups.map((group) => (
          <section key={group.key} className={styles.archiveMonth} aria-label={group.label}>
            <h2 className={styles.archiveMonthTitle}>{group.label}</h2>
            <ul className={styles.archiveList}>
              {group.items.map((article) => (
                <li key={article.id}>
                  <time className={styles.archiveDate} dateTime={article.iso}>
                    {article.date}
                  </time>
                  <Link to={articlePath(article.id)}>{article.title}</Link>
                  {article.author_name && <span className={styles.archiveAuthor}> · {article.author_name}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </Layout>
  );
}
