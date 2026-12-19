import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { withDevDetail } from '../../lib/devError';
import { groupPeople, teamAnchor } from '../../lib/people';
import PeopleGroup from '../../components/People/PeopleGroup';
import styles from '../../components/People/styles.module.css';

// people directory: mỗi ban 1 nhóm, xếp theo people_teams.sort_order (TPM, Engineering, PD & XD, ...)
export default function People() {
  // status: 'loading' | 'ready' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', teams: [], people: [], errorText: '' });

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', teams: [], people: [], errorText: '' });
      return undefined;
    }
    let active = true;

    (async () => {
      const [teamsRes, peopleRes] = await Promise.all([
        supabase.from('people_teams').select('slug, name, responsibility, kind, sort_order').order('sort_order'),
        supabase
          .from('people')
          .select('id, team_slug, english_name, vietnamese_name, role, photo, sort_order')
          .order('sort_order')
          .order('id'),
      ]);
      if (!active) return;

      const error = teamsRes.error || peopleRes.error;
      if (error) {
        setState({
          status: 'error',
          teams: [],
          people: [],
          errorText: withDevDetail('Could not load people. Please try again later.', error),
        });
      } else {
        setState({ status: 'ready', teams: teamsRes.data || [], people: peopleRes.data || [], errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const teams = useMemo(() => groupPeople(state.teams, state.people), [state.teams, state.people]);

  return (
    <Layout title="People" description="The people behind MathAlgo">
      <main className={styles.directory}>
        <header className={styles.directoryHeader}>
          <h1 className={styles.directoryTitle}>MathAlgo's People</h1>
        </header>

        {state.status === 'loading' && <div className={styles.notice}>Loading</div>}

        {state.status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            The site is not configured (missing Supabase environment variables).
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {state.errorText}
          </div>
        )}

        {state.status === 'ready' &&
          teams.map((team) => (
            <PeopleGroup
              key={team.slug}
              id={teamAnchor(team.slug)}
              title={team.name}
              intro={team.responsibility}
              people={team.members}
            />
          ))}
      </main>
    </Layout>
  );
}
