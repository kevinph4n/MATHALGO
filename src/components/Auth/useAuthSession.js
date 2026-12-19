import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';

// supabase session, ready = first check done
export default function useAuthSession() {
  const [state, setState] = useState({ session: null, ready: false });

  useEffect(() => {
    if (!supabase) {
      setState({ session: null, ready: true });
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ session: data.session, ready: true });
    });

    // state only, no supabase calls in this callback
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState({ session, ready: true });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
