import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { collectCategories, filterByCategory, sortCompetitions } from '../../lib/competitionFormat';
import { withDevDetail } from '../../lib/devError';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import CompetitionList from '../../components/Competitions/CompetitionList';
import TopicFilter from '../../components/Articles/TopicFilter';
import styles from '../../components/Articles/styles.module.css';

const MAX_COMPETITIONS = 100;

export default function Competitions() {
  // status: 'loading' | 'ready' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', competitions: [], errorText: '' });
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', competitions: [], errorText: '' });
      return undefined;
    }

    let active = true;

    (async () => {
      const { data, error } = await supabase
        .from('competitions')
        .select('id, title, author_name, category, is_pinned, view_count, deadline, description, created_at')
        .order('created_at', { ascending: false })
        .limit(MAX_COMPETITIONS);

      const competitions = error
        ? []
        : sortCompetitions(await attachAuthorUsernames(data || [], 'get_competition_authors'));

      if (!active) return;
      if (error) {
        setState({
          status: 'error',
          competitions: [],
          errorText: withDevDetail('Không tải được danh sách cuộc thi. Bạn thử lại sau nha.', error),
        });
      } else {
        setState({ status: 'ready', competitions, errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => collectCategories(state.competitions), [state.competitions]);
  const visible = useMemo(() => filterByCategory(state.competitions, category), [state.competitions, category]);

  return (
    <Layout title="Cuộc thi" description="Hackathon, lập trình thi đấu và các sự kiện để tham gia">
      <main className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Cuộc thi</h1>
          <p className={styles.pageIntro}>
            Hackathon, lập trình thi đấu và các sự kiện khác. Cuộc thi còn hạn đăng ký hiện trước, xếp theo hạn chót.
          </p>
        </header>

        {state.status === 'loading' && <div className={styles.notice}>Đang tải cuộc thi...</div>}

        {state.status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {state.errorText}
          </div>
        )}

        {state.status === 'ready' && state.competitions.length === 0 && (
          <div className={styles.notice}>Chưa có cuộc thi nào.</div>
        )}

        {state.status === 'ready' && state.competitions.length > 0 && (
          <>
            <div className={styles.toolbar}>
              <span className={styles.count}>
                {visible.length} cuộc thi
              </span>
              <TopicFilter
                topics={categories}
                value={category}
                onChange={setCategory}
                label="Loại"
                id="competition-category-filter"
              />
            </div>

            {visible.length > 0 ? (
              <CompetitionList competitions={visible} />
            ) : (
              <div className={styles.notice}>Loại này chưa có cuộc thi nào.</div>
            )}
          </>
        )}
      </main>
    </Layout>
  );
}
