import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';

export const PROFILE_UPDATED_EVENT = 'mathalgo:profile-updated';

// tell other components (navbar) that the profile changed
export function notifyProfileUpdated() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

// own profile row (rls: only the signed-in user's row is readable)
export default function useMyProfile(userId) {
  const [state, setState] = useState({ profile: null, loading: Boolean(userId), error: null });

  useEffect(() => {
    if (!userId || !supabase) {
      setState({ profile: null, loading: false, error: null });
      return undefined;
    }

    let active = true;

    const load = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, full_name, avatar_url, bio, education_degree, education_school')
        .eq('id', userId)
        .maybeSingle();
      if (active) setState({ profile: data || null, loading: false, error: error || null });
    };

    load();
    window.addEventListener(PROFILE_UPDATED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(PROFILE_UPDATED_EVENT, load);
    };
  }, [userId]);

  return state;
}
