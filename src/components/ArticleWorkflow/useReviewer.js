import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { REVIEW_UPDATED_EVENT } from '../../lib/articleWorkflow';
import useAuthSession from '../Auth/useAuthSession';

// { ready, isReviewer, pendingCount, session }
// isReviewer = admin hoặc reviewer (supabase/roles.sql), checked in the database
export default function useReviewer() {
  const { session, ready: sessionReady } = useAuthSession();
  const userId = session?.user?.id || null;
  const [state, setState] = useState({ checkedFor: undefined, isReviewer: false, pendingCount: 0 });

  useEffect(() => {
    if (!sessionReady) return undefined;
    if (!userId || !supabase) {
      setState({ checkedFor: null, isReviewer: false, pendingCount: 0 });
      return undefined;
    }

    let active = true;
    const load = async () => {
      const { data, error } = await supabase.rpc('review_pending_count');
      if (!active) return;
      const isReviewer = !error && typeof data === 'number';
      setState({ checkedFor: userId, isReviewer, pendingCount: isReviewer ? data : 0 });
    };

    load();
    window.addEventListener(REVIEW_UPDATED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(REVIEW_UPDATED_EVENT, load);
    };
  }, [sessionReady, userId]);

  const ready = sessionReady && state.checkedFor === userId;
  return {
    ready,
    session,
    isReviewer: ready && state.isReviewer,
    pendingCount: ready ? state.pendingCount : 0,
  };
}
