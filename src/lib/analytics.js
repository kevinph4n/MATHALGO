import posthog from 'posthog-js';

// custom event, only when posthog is running (src/clientModules/posthog.js)
// name: snake_case, past tense, never change it (renaming loses history)
// never put text the user typed (name, cv, bio...) in props
export function track(name, props) {
  try {
    if (typeof window !== 'undefined' && posthog.__loaded) posthog.capture(name, props);
  } catch {
    // analytics must never break the page
  }
}
