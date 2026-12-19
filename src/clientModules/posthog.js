import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import posthog from 'posthog-js';
import { supabase } from '../supabaseClient';

// analytics: off during the static build (ssr), on localhost, or without POSTHOG_KEY
const { posthogKey, posthogHost } = siteConfig.customFields || {};
const inBrowser = ExecutionEnvironment.canUseDOM;
const isLocal = inBrowser && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
const enabled = inBrowser && typeof posthogKey === 'string' && posthogKey.startsWith('phc_') && !isLocal;

if (enabled) {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    person_profiles: 'identified_only', // visitors counted, profiles only for logged-in users
    capture_pageview: false, // sent below on every route change (docusaurus is a spa)
    capture_pageleave: true,
    respect_dnt: true, // browser "do not track" -> nothing is sent
    session_recording: {
      maskAllInputs: true, // replays never show what people type
    },
  });

  // logged in -> user id only (no email); signed out -> new anonymous visitor
  if (supabase) {
    supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user?.id) posthog.identify(session.user.id);
      else if (event === 'SIGNED_OUT') posthog.reset();
    });
  }
}

// spa route change -> pageview (also runs on the first load)
export function onRouteDidUpdate({ location, previousLocation }) {
  if (!enabled) return;
  if (
    previousLocation &&
    location.pathname === previousLocation.pathname &&
    location.search === previousLocation.search
  ) {
    return;
  }
  posthog.capture('$pageview');
}
