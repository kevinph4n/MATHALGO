import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { parseArticleId } from '../../lib/articleFormat';
import { withDevDetail } from '../../lib/devError';
import { selectCompetitions } from '../../lib/competitionQuery';
import { attachAuthorUsernames } from '../../lib/articleAuthors';
import CompetitionView from '../../components/Competitions/CompetitionView';
import styles from '../../components/Articles/styles.module.css';

const COLUMNS =
  'id, title, author_name, category, is_pinned, view_count, event_date, deadline, location, team_size, topic, register_url, images, content, description, created_at';

// full competition: /competitions/read?id=3
export default function CompetitionRead() {
  const location = useLocation();

  // status: 'loading' | 'ready' | 'notfound' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', competition: null, errorText: '' });
  const competitionId = state.competition ? state.competition.id : null;
  const countedRef = useRef(null);

  // 1) load competition
  useEffect(() => {
    const id = parseArticleId(location.search);

    if (!id) {
      setState({ status: 'notfound', competition: null, errorText: '' });
      return undefined;
    }
    if (!supabase) {
      setState({ status: 'unconfigured', competition: null, errorText: '' });
      return undefined;
    }

    let active = true;
    setState({ status: 'loading', competition: null, errorText: '' });

    (async () => {
      const { data, error } = await selectCompetitions(COLUMNS, (query) => query.eq('id', id).maybeSingle());

      const [competition] =
        data && !error ? await attachAuthorUsernames([data], 'get_competition_authors') : [data];

      if (!active) return;
      if (error) {
        setState({
          status: 'error',
          competition: null,
          errorText: withDevDetail('Không tải được cuộc thi này. Bạn thử lại sau nha.', error),
        });
      } else if (!data) {
        setState({ status: 'notfound', competition: null, errorText: '' });
      } else {
        setState({ status: 'ready', competition, errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, [location.search]);

  // 2) view count: +1 on every open (ref: no double count in strict mode)
  useEffect(() => {
    if (!supabase || competitionId === null) return;
    const key = `${location.key}:${competitionId}`;
    if (countedRef.current === key) return;
    countedRef.current = key;

    (async () => {
      const { data, error } = await supabase.rpc('record_competition_view', {
        p_competition_id: competitionId,
      });
      if (error || typeof data !== 'number') return;
      setState((current) =>
        current.competition && current.competition.id === competitionId
          ? { ...current, competition: { ...current.competition, view_count: data } }
          : current,
      );
    })();
  }, [location.key, competitionId]);

  const { status, competition, errorText } = state;

  return (
    <Layout title={competition ? competition.title : 'Cuộc thi'}>
      <main className={status === 'ready' ? styles.readerPage : styles.page}>
        {status !== 'ready' && (
          <Link className={styles.back} to="/competitions">
            ← Tất cả cuộc thi
          </Link>
        )}

        {status === 'loading' && <div className={styles.notice}>Đang tải cuộc thi...</div>}

        {status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {errorText}
          </div>
        )}

        {status === 'notfound' && <div className={styles.notice}>Không tìm thấy cuộc thi.</div>}

        {status === 'ready' && competition && (
          <CompetitionView
            competition={competition}
            before={
              <Link className={styles.back} to="/competitions">
                ← Tất cả cuộc thi
              </Link>
            }
          />
        )}
      </main>
    </Layout>
  );
}
