import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import { createClient } from '@supabase/supabase-js';

// public anon key only, data protected by rls
const { supabaseUrl, supabaseAnonKey } = siteConfig.customFields || {};

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const inBrowser = ExecutionEnvironment.canUseDOM;

// null when env vars are missing
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        // ssr: no browser storage / url
        persistSession: inBrowser,
        autoRefreshToken: inBrowser,
        detectSessionInUrl: inBrowser,
        // pkce: one-time code in e-mail links
        flowType: 'pkce',
      },
    })
  : null;
