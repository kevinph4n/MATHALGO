import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { CATEGORY_ORDER, countByCategory, filterByCategory, sortCompetitions } from '../../lib/competitionFormat';
import { withDevDetail } from '../../lib/devError';
import CompetitionList from '../../components/Competitions/CompetitionList';
import TopicFilter from '../../components/Articles/TopicFilter';
import PageHero from '../../components/PageHero';
import { selectCompetitions } from '../../lib/competitionQuery';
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
      const { data, error } = await selectCompetitions(
        'id, title, category, is_pinned, deadline, description, created_at',
        (query) => query.order('created_at', { ascending: false }).limit(MAX_COMPETITIONS),
      );
      const competitions = error ? [] : sortCompetitions(data || []);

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

  const counts = useMemo(() => countByCategory(state.competitions), [state.competitions]);
  const visible = useMemo(() => filterByCategory(state.competitions, category), [state.competitions, category]);

  return (
    <Layout title="Cuộc thi" description="Hackathon, business case, quant, thi toán, thi lập trình và khởi nghiệp dành cho sinh viên, cập nhật theo hạn đăng ký.">
      <main className={styles.pageWide}>
        <PageHero
          title="Cuộc thi"
          actions={
            <Link className="button button--primary" to="/projects#tim-dong-doi">
              Tìm đồng đội
            </Link>
          }>
          <p>Các cuộc thi học thuật, công nghệ, tài chính định lượng và khởi nghiệp dành cho sinh viên.</p>
        </PageHero>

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
              <TopicFilter
                topics={CATEGORY_ORDER}
                value={category}
                onChange={setCategory}
                label="Loại"
                counts={counts}
                total={state.competitions.length}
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
