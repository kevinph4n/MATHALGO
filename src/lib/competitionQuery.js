import { supabase } from '../supabaseClient';

// organizer và logo là 2 cột mới (supabase/competition_categories_logos.sql)
// chưa chạy file đó thì database báo 42703 (không có cột), khi đó tải lại không có 2 cột này để trang vẫn chạy
export async function selectCompetitions(columns, build) {
  const run = (list) => build(supabase.from('competitions').select(list));
  const result = await run(`${columns}, organizer, logo`);
  return result.error?.code === '42703' ? run(columns) : result;
}
