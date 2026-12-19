// 02: attacker with only the public anon key (anyone can copy it from the browser)
// safe on production: writes target id -1 or rows that break a constraint,
// so even when a check FAILS nothing real is changed
import { anonClient, config, hasSupabase, reporter, denied, errText, rest, pass, fail, warn, info, skip, TAG } from './lib.mjs';

const r = reporter('02-anon');

if (!hasSupabase()) {
  await r.test('A0', 'Cấu hình Supabase', 'Info', async () => skip('thiếu REACT_APP_SUPABASE_URL / ANON_KEY trong .env'));
  r.finish();
  process.exit();
}

const db = anonClient();

// 1) private tables: anon must read nothing
const privateTables = [
  'profiles', 'oke', 'user_roles', 'site_editors', 'deleted_articles', 'view_hits',
  'article_reviews', 'projects', 'project_members', 'article_stars', 'tree_layout', 'tree_settings',
];
for (const table of privateTables) {
  await r.test(`A1.${table}`, `Đọc bảng riêng "${table}"`, 'High', async () => {
    const res = await db.from(table).select('*').limit(5);
    return denied(res) ? pass(errText(res)) : fail(`đọc được ${res.data.length} dòng`);
  });
}

// 2) hidden columns
for (const [table, column] of [['articles', 'user_id'], ['articles', 'reviewed_by'], ['competitions', 'user_id']]) {
  await r.test(`A2.${table}.${column}`, `Đọc cột ẩn ${table}.${column}`, 'Medium', async () => {
    const res = await db.from(table).select(`id, ${column}`).limit(3);
    return res.error ? pass(errText(res)) : fail(`đọc được ${column}`);
  });
}

await r.test('A2.people.email', 'Email thành viên trong bảng people (public để hiện trang People)', 'Low', async () => {
  const res = await db.from('people').select('email').not('email', 'is', null);
  if (res.error) return pass(errText(res));
  return res.data.length ? warn(`${res.data.length} email đọc được qua API – bot có thể cào để spam`) : pass('kg có email nào public');
});

// 3) drafts / pending / returned articles
await r.test('A3', 'Đọc bài chưa duyệt (draft / pending / returned)', 'High', async () => {
  const res = await db.from('articles').select('id, status').neq('status', 'published').limit(5);
  return denied(res) ? pass(errText(res)) : fail(`thấy ${res.data.length} bài chưa đăng`);
});

// 4) writes: INSERT of an empty row ({} = all default values).
//    42501 = blocked by grant / rls (good). 23502 / 23514 = got past security, only a NOT NULL / CHECK rule stopped it (bad, but no row created)
const insertTables = [
  'articles', 'competitions', 'profiles', 'user_roles', 'site_editors', 'people', 'roadmaps',
  'article_reviews', 'view_hits', 'deleted_articles', 'article_stars', 'tree_layout', 'tree_settings',
];
for (const table of insertTables) {
  await r.test(`A4.${table}`, `Ghi (INSERT) vào "${table}"`, 'Critical', async () => {
    const res = await db.from(table).insert({}).select();
    if (!res.error) return fail('INSERT thành công!');
    return String(res.error.code) === '42501' || res.status === 401 || res.status === 403
      ? pass(errText(res))
      : fail(`qua được lớp quyền, chỉ bị chặn bởi ràng buộc dữ liệu: ${errText(res)}`);
  });
}

// 5) update / delete on id -1 (no real row): a grant error proves the door is closed
for (const table of ['articles', 'competitions', 'profiles', 'user_roles', 'people', 'roadmaps']) {
  const key = table === 'profiles' ? '00000000-0000-0000-0000-000000000000' : -1;
  const keyCol = table === 'user_roles' ? 'user_id' : 'id';
  const keyVal = table === 'user_roles' ? '00000000-0000-0000-0000-000000000000' : key;
  await r.test(`A5.update.${table}`, `Sửa (UPDATE) bảng "${table}"`, 'Critical', async () => {
    const patch = { user_roles: { role: 'admin' }, profiles: { full_name: 'x' }, people: { english_name: 'x' } }[table] || { title: 'x' };
    const res = await db.from(table).update(patch).eq(keyCol, keyVal).select();
    return res.error ? pass(errText(res)) : warn('kg báo lỗi quyền (chỉ còn RLS chặn) – xem lại grant');
  });
  await r.test(`A5.delete.${table}`, `Xoá (DELETE) bảng "${table}"`, 'Critical', async () => {
    const res = await db.from(table).delete().eq(keyCol, keyVal).select();
    return res.error ? pass(errText(res)) : warn('kg báo lỗi quyền (chỉ còn RLS chặn) – xem lại grant');
  });
}

// 6) privileged rpc functions (-1 = no real row)
const privilegedRpc = [
  ['my_articles', {}],
  ['save_my_article', { p_id: null, p_title: `${TAG} anon`, p_topic: 'Kiến thức', p_content: 'x' }],
  ['submit_my_article', { p_id: -1 }],
  ['withdraw_my_article', { p_id: -1 }],
  ['delete_my_article', { p_id: -1 }],
  ['get_article_reviews', { p_article_id: -1 }],
  ['review_queue', {}],
  ['review_pending_count', {}],
  ['review_article', { p_id: -1, p_action: 'publish', p_note: null }],
  ['admin_delete_article', { p_id: -1, p_reason: null }],
  ['admin_deleted_articles', {}],
  ['admin_deleted_article', { p_id: -1 }],
  ['admin_restore_article', { p_id: -1 }],
  ['is_site_editor', {}],
  ['has_role', { p_role: 'admin' }],
  ['my_avatar_count', {}],
  ['view_viewer_key', {}],
  ['view_hit_allowed', { p_kind: 'article', p_item_id: -1, p_viewer: 'x' }],
  ['toggle_article_star', { p_article_id: -1 }],
  ['my_starred_articles', {}],
  ['save_tree_layout', { p_layout: [], p_style: null }],
];
for (const [fn, args] of privilegedRpc) {
  await r.test(`A6.${fn}`, `Gọi hàm riêng ${fn}() khi chưa đăng nhập`, 'High', async () => {
    const res = await db.rpc(fn, args);
    if (res.error) return pass(errText(res));
    // some functions answer null / [] to outsiders on purpose
    return res.data === null || (Array.isArray(res.data) && res.data.length === 0)
      ? warn(`gọi được nhưng trả rỗng (${JSON.stringify(res.data)}) – nên revoke khỏi anon`)
      : fail(`trả dữ liệu: ${JSON.stringify(res.data).slice(0, 120)}`);
  });
}

// 7) public functions: work, and leak nothing private
const { data: newest } = await db.from('articles').select('id').eq('status', 'published').order('created_at', { ascending: false }).limit(20);
const ids = (newest || []).map((a) => a.id);

const now = new Date(Date.now() + 7 * 3600000); // vietnam time
const board = await db.rpc('get_leaderboard', { p_period: 'quarter', p_year: now.getUTCFullYear(), p_index: Math.floor(now.getUTCMonth() / 3) + 1, p_sort: 'articles' });
const authorsRes = await db.rpc('get_article_authors', { p_ids: ids });
const someUsername =
  (Array.isArray(board.data) && board.data[0]?.username) ||
  (Array.isArray(authorsRes.data) && authorsRes.data.find((a) => a.username)?.username);

// private = e-mail / phone / auth fields, or any user uuid (article / project ids are numbers and public)
const FORBIDDEN_KEYS = /"(user_id|email|phone|raw_user_meta_data|encrypted_password|reviewed_by|deleted_by)"\s*:|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
await r.test('A7.leaderboard', 'get_leaderboard kg lộ id / email', 'Medium', async () => {
  if (board.error || !Array.isArray(board.data)) return warn(errText(board));
  return FORBIDDEN_KEYS.test(JSON.stringify(board.data)) ? fail('có khoá nhạy cảm') : pass(`${board.data.length} dòng, kg có id/email`);
});

await r.test('A7.profile', 'get_public_profile kg lộ id / email', 'Medium', async () => {
  if (!someUsername) return skip('kg tìm được username nào để thử');
  const res = await db.rpc('get_public_profile', { p_username: someUsername });
  if (res.error || !res.data) return warn(errText(res));
  const keys = Object.keys(res.data);
  return FORBIDDEN_KEYS.test(JSON.stringify(res.data)) ? fail(`có khoá nhạy cảm: ${keys.join(',')}`) : pass(`khoá: ${keys.join(', ')}`);
});

await r.test('A7.authors', 'get_article_authors chỉ trả bài đã đăng', 'Medium', async () => {
  const res = await db.rpc('get_article_authors', { p_ids: [...ids, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] });
  if (res.error) return warn(errText(res));
  const { data: visible } = await db.from('articles').select('id').in('id', res.data.map((x) => x.id));
  const hidden = res.data.filter((x) => !(visible || []).some((v) => v.id === x.id));
  return hidden.length ? fail(`lộ tác giả của bài chưa đăng: ${hidden.map((x) => x.id).join(',')}`) : pass(`${res.data.length} bài, đều public`);
});

await r.test('A7.stars', 'get_article_stars kg lộ ai đã thả sao', 'Medium', async () => {
  const res = await db.rpc('get_article_stars', { p_ids: [...ids, -1] });
  if (res.error) return warn(errText(res));
  return FORBIDDEN_KEYS.test(JSON.stringify(res.data)) ? fail('có user id / email') : pass(`${res.data.length} bài, chỉ có số sao`);
});

await r.test('A7.tree', 'get_contribution_tree (khách) chỉ thấy bài đã đăng', 'High', async () => {
  if (!someUsername) return skip('kg tìm được username nào để thử');
  const res = await db.rpc('get_contribution_tree', { p_username: someUsername });
  if (res.error || !res.data) return warn(errText(res));
  const hidden = (res.data.articles || []).filter((a) => a.status !== 'published');
  if (hidden.length) return fail(`khách thấy ${hidden.length} bài chưa đăng`);
  if (res.data.is_owner) return fail('khách được coi là chủ cây');
  return FORBIDDEN_KEYS.test(JSON.stringify(res.data)) ? fail('có user id / email') : pass(`${(res.data.articles || []).length} bài, đều đã đăng`);
});

await r.test('A7.badges', 'get_profile_badges với input lạ', 'Low', async () => {
  const payloads = ["' or 1=1 --", 'a'.repeat(5000), '../../etc/passwd', null];
  for (const p of payloads) {
    const res = await db.rpc('get_profile_badges', { p_username: p });
    if (res.data !== null && !res.error) return fail(`input ${String(p).slice(0, 20)} trả dữ liệu`);
  }
  return pass('mọi input lạ đều trả null');
});

// 8) storage
await r.test('A8.buckets', 'Liệt kê bucket storage', 'Low', async () => {
  const res = await db.storage.listBuckets();
  return res.error || (res.data || []).length === 0 ? pass(res.error?.message || '0 bucket') : warn(`thấy ${res.data.length} bucket`);
});

for (const bucket of ['avatars', 'article-images', 'people']) {
  await r.test(`A8.list.${bucket}`, `Liệt kê file trong bucket "${bucket}"`, 'Medium', async () => {
    const res = await db.storage.from(bucket).list('', { limit: 20 });
    return res.error || (res.data || []).length === 0 ? pass(res.error?.message || '0 file') : fail(`thấy ${res.data.length} file/folder`);
  });
  await r.test(`A8.upload.${bucket}`, `Upload file vào "${bucket}" khi chưa đăng nhập`, 'High', async () => {
    const name = bucket === 'avatars' ? `00000000-0000-0000-0000-000000000000/avatar-1700000000000.jpg` : bucket === 'article-images' ? `articles/1/${'0'.repeat(32)}.webp` : `sectest-${Date.now()}.jpg`;
    const type = bucket === 'article-images' ? 'image/webp' : 'image/jpeg';
    const res = await db.storage.from(bucket).upload(name, Buffer.from([0xff, 0xd8, 0xff, 0xd9]), { contentType: type, upsert: false });
    return res.error ? pass(res.error.message) : fail(`upload được: ${bucket}/${name} (nhớ xoá tay trên dashboard)`);
  });
}

// 9) api surface (info)
await r.test('A9.openapi', 'Schema API lộ ra cho anon (OpenAPI)', 'Info', async () => {
  const res = await rest('/rest/v1/');
  if (res.status !== 200 || !res.json) return pass(`status ${res.status}`);
  const paths = Object.keys(res.json.paths || {}).filter((p) => p !== '/');
  return info(`${paths.length} endpoint: ${paths.slice(0, 40).join(' ')}`);
});

await r.test('A9.graphql', 'GraphQL introspection', 'Low', async () => {
  const res = await rest('/graphql/v1', { method: 'POST', body: { query: '{ __schema { queryType { fields { name } } } }' } });
  const fields = res.json?.data?.__schema?.queryType?.fields?.map((f) => f.name) || [];
  // these tables are public on purpose (read only)
  const PUBLIC = ['articles', 'competitions', 'people', 'peopleTeams', 'peopleSections', 'roadmaps', 'roadmapItems', 'roadmapResources'];
  const tables = fields.filter((f) => f.endsWith('Collection')).map((f) => f.replace(/Collection$/, ''));
  const unexpected = tables.filter((t) => !PUBLIC.includes(t));
  if (res.status >= 400) return pass(`status ${res.status}`);
  if (unexpected.length) return fail(`graphql lộ bảng riêng: ${unexpected.join(', ')}`);
  return pass(`chỉ thấy bảng public: ${tables.join(', ') || '(kg có)'}`);
});

// 10) forged tokens
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
const future = Math.floor(Date.now() / 1000) + 3600;
const forged = {
  'role=service_role, chữ ký giả': `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ iss: 'supabase', role: 'service_role', exp: future })}.${'A'.repeat(43)}`,
  'alg=none': `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ iss: 'supabase', role: 'service_role', exp: future })}.`,
  'authenticated, sub giả': `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'authenticated', sub: '00000000-0000-0000-0000-000000000000', exp: future })}.${'B'.repeat(43)}`,
};
for (const [label, token] of Object.entries(forged)) {
  await r.test(`A10.${label}`, `JWT giả mạo (${label})`, 'Critical', async () => {
    // articles is readable by anon, so a 200 here would mean the fake token was accepted
    const res = await rest('/rest/v1/articles?select=id&limit=1', { token });
    return res.status === 401 || res.status === 403 ? pass(`${res.status}`) : fail(`status ${res.status}: ${res.text.slice(0, 100)}`);
  });
}

r.finish();
