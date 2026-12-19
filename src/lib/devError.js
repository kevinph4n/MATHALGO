// localhost only: append raw supabase error
export function withDevDetail(text, error) {
  if (process.env.NODE_ENV === 'production' || !error) return text;
  return `${text} [DEV: ${error.code ?? ''} – ${error.message ?? ''}]`;
}
