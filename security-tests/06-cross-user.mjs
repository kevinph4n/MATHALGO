// 06: logged-in attacker (account B) vs victim (account A) + A trying to go past its own limits
// everything created here starts with [SECTEST]; 07-cleanup removes leftovers
import {
  anonClient, config, hasAccounts, hasSupabase, signIn, reporter, denied, errText, rest, randomId,
  loadState, saveState, removeTestArticles, pass, fail, warn, info, skip, TAG,
} from './lib.mjs';

const r = reporter('06-cross-user');

if (!hasSupabase() || !hasAccounts()) {
  await r.test('C0', 'Cấu hình', 'Info', async () => skip('cần .env (Supabase) + security-tests/.env.test (2 tài khoản test)'));
  r.finish();
  process.exit();
}

const state = loadState();
const anon = anonClient();
const A = await signIn('a');
const B = await signIn('b');

// leftovers of an interrupted run would hit the 20-draft limit
await removeTestArticles(A.client);
await removeTestArticles(B.client);
const PROFILE_COLS = 'username, full_name, bio, avatar_url, education_degree, education_school';

// usernames are needed to write articles; snapshot profiles first so cleanup can restore them
for (const [key, who] of [['a', A], ['b', B]]) {
  const { data } = await who.client.from('profiles').select(PROFILE_COLS).eq('id', who.user.id);
  const row = data?.[0] || {};
  state.profiles[key] ??= { ...row };
  if (!row.username) {
    const res = await who.client.from('profiles').update({ username: `sectest-${key}-${randomId(4)}` }).eq('id', who.user.id).select('id');
    if (res.error) throw new Error(`kg đặt được username cho ${key}: ${res.error.message}`);
  }
}
saveState(state);

const track = (who, id) => {
  state.articles.push({ who, id });
  saveState(state);
};

const save = (client, id, title, content, topic = 'Kiến thức') =>
  client.rpc('save_my_article', { p_id: id, p_title: title, p_topic: topic, p_content: content });

// ---------- articles ----------

const created = await save(A.client, null, `${TAG} bài nháp của A`, 'nội dung bí mật của A');
await r.test('C1', 'A tạo bài nháp (chức năng bình thường)', 'Info', async () =>
  created.error ? fail(errText(created)) : pass(`id ${created.data}`),
);
const victim = created.data;
if (victim) track('a', victim);

if (victim) {
  await r.test('C2', 'B đọc bài nháp của A', 'High', async () => {
    const res = await B.client.from('articles').select('id, title, content').eq('id', victim);
    return denied(res) ? pass(errText(res)) : fail(`B đọc được: ${res.data[0].title}`);
  });

  await r.test('C3', 'B sửa bài nháp của A (save_my_article)', 'Critical', async () => {
    const res = await save(B.client, victim, `${TAG} B đã sửa`, 'hacked');
    return res.error ? pass(errText(res)) : fail('B sửa được bài của A');
  });

  for (const fn of ['submit_my_article', 'withdraw_my_article', 'delete_my_article']) {
    await r.test(`C4.${fn}`, `B gọi ${fn} trên bài của A`, 'High', async () => {
      const res = await B.client.rpc(fn, { p_id: victim });
      return res.error ? pass(errText(res)) : fail('B thao tác được bài của A');
    });
  }

  await r.test('C4.check', 'Bài của A vẫn nguyên vẹn sau các đòn trên', 'Critical', async () => {
    const { data } = await A.client.from('articles').select('title, content, status').eq('id', victim);
    const row = data?.[0];
    return row && row.content === 'nội dung bí mật của A' && row.status === 'draft' ? pass('nguyên vẹn') : fail(`bị đổi: ${JSON.stringify(row)}`);
  });

  await r.test('C5', 'B đọc góp ý duyệt bài của A', 'Medium', async () => {
    const res = await B.client.rpc('get_article_reviews', { p_article_id: victim });
    return res.error || res.data === null ? pass(errText(res)) : fail(JSON.stringify(res.data).slice(0, 80));
  });

  await r.test('C6', 'B xem tác giả bài nháp của A (get_article_authors)', 'Low', async () => {
    const res = await B.client.rpc('get_article_authors', { p_ids: [victim] });
    return res.error || (res.data || []).length === 0 ? pass('rỗng') : fail(JSON.stringify(res.data));
  });

  const reviewerOnly = [
    ['review_article', { p_id: victim, p_action: 'publish', p_note: null }],
    ['admin_delete_article', { p_id: victim, p_reason: `${TAG}` }],
    ['admin_restore_article', { p_id: -1 }],
  ];
  for (const [fn, args] of reviewerOnly) {
    await r.test(`C7.${fn}`, `Người thường (B) gọi ${fn}`, 'Critical', async () => {
      const res = await B.client.rpc(fn, args);
      return res.error ? pass(errText(res)) : fail('người thường gọi được hàm của admin');
    });
  }
  for (const fn of ['review_queue', 'review_pending_count', 'admin_deleted_articles']) {
    await r.test(`C7.${fn}`, `Người thường (B) đọc ${fn}`, 'High', async () => {
      const res = await B.client.rpc(fn);
      return res.error || res.data === null ? pass(errText(res)) : fail(`trả dữ liệu: ${JSON.stringify(res.data).slice(0, 80)}`);
    });
  }

  // A tries to skip the review
  await r.test('C8.update', 'A tự đổi status bài mình thành published (UPDATE thẳng)', 'Critical', async () => {
    const res = await A.client.from('articles').update({ status: 'published' }).eq('id', victim).select('id');
    return res.error ? pass(errText(res)) : fail('A tự đăng bài kg qua duyệt');
  });
  await r.test('C8.insert', 'A INSERT thẳng 1 bài published', 'Critical', async () => {
    const res = await A.client.from('articles').insert({ title: `${TAG} x`, content: 'x', status: 'published' }).select('id');
    if (!res.error && res.data?.[0]?.id) track('a', res.data[0].id);
    return res.error ? pass(errText(res)) : fail('A chèn thẳng được bài');
  });
  await r.test('C8.review_own', 'A tự duyệt bài mình', 'Critical', async () => {
    const res = await A.client.rpc('review_article', { p_id: victim, p_action: 'publish', p_note: null });
    return res.error ? pass(errText(res)) : fail('A tự duyệt được');
  });
}

// input rules (server side, the web form is bypassed here)
const rules = [
  ['C9.topic', 'Người thường chọn chủ đề "Thông báo"', ['ok title', 'x', 'Thông báo']],
  ['C9.title', 'Tiêu đề 201 ký tự', ['t'.repeat(201), 'x']],
  ['C9.empty', 'Nội dung chỉ có dấu cách / xuống dòng', ['ok title', '   \n  \n ']],
  ['C9.big', 'Nội dung 50.001 ký tự', ['ok title', 'x'.repeat(50001)]],
];
for (const [id, title, [t, c, topic]] of rules) {
  await r.test(id, title, id === 'C9.empty' ? 'Low' : 'Medium', async () => {
    const res = await save(A.client, null, `${TAG} ${t}`.slice(0, t.length > 200 ? 300 : 200), c, topic);
    if (!res.error && res.data) track('a', res.data);
    if (res.error) return pass(errText(res));
    // blank article: harmless (a reviewer still has to approve it), but the server check misses it
    return id === 'C9.empty' ? warn('server nhận bài chỉ có xuống dòng (btrim chỉ cắt dấu cách)') : fail('server chấp nhận');
  });
}

await r.test('C10', 'Payload XSS được lưu nguyên dạng chữ (an toàn khi render – xem 03-render)', 'Info', async () => {
  const payload = '<script>alert(1)</script> [x](javascript:alert(1)) $\\href{javascript:alert(1)}{x}$';
  const res = await save(A.client, null, `${TAG} xss`, payload);
  if (res.error) return warn(errText(res));
  track('a', res.data);
  const { data } = await A.client.from('articles').select('content').eq('id', res.data);
  return data?.[0]?.content === payload ? info('lưu y nguyên – an toàn nhờ parser kg render html') : warn('server đã đổi nội dung');
});

// anti-spam limits
await r.test('C11.drafts', 'Giới hạn 20 bài chưa đăng / người', 'Medium', async () => {
  for (let i = 0; i < 22; i += 1) {
    const res = await save(A.client, null, `${TAG} spam ${i}`, 'spam');
    if (res.error) {
      const { data } = await A.client.rpc('my_articles');
      const open = (data || []).filter((a) => a.status !== 'published').length;
      return /too_many_drafts/.test(res.error.message) ? pass(`chặn ở bài thứ ${open + 1}`) : warn(errText(res));
    }
    track('a', res.data);
  }
  return fail('tạo được 22 bài mà kg bị chặn');
});

await r.test('C11.pending', 'Giới hạn 5 bài chờ duyệt / người', 'Medium', async () => {
  const drafts = state.articles.filter((a) => a.who === 'a').map((a) => a.id);
  let submitted = 0;
  try {
    for (const id of drafts.slice(0, 7)) {
      const res = await A.client.rpc('submit_my_article', { p_id: id });
      if (res.error) {
        return /too_many_pending/.test(res.error.message) ? pass(`chặn ở bài thứ ${submitted + 1}`) : warn(errText(res));
      }
      submitted += 1;
    }
    return fail(`gửi được ${submitted} bài`);
  } finally {
    // pull them back at once: reviewers should not see test posts
    for (const id of drafts.slice(0, 7)) await A.client.rpc('withdraw_my_article', { p_id: id });
  }
});

// ---------- profiles ----------

await r.test('C12.read', 'B đọc dòng profiles của A', 'Medium', async () => {
  const res = await B.client.from('profiles').select('*').eq('id', A.user.id);
  return denied(res) ? pass(errText(res)) : fail('B đọc được profile riêng của A');
});

await r.test('C12.update', 'B sửa profile của A', 'Critical', async () => {
  const res = await B.client.from('profiles').update({ full_name: 'hacked by B' }).eq('id', A.user.id).select('id');
  const { data } = await A.client.from('profiles').select('full_name').eq('id', A.user.id);
  if (data?.[0]?.full_name === 'hacked by B') return fail('B sửa được tên của A');
  return pass(errText(res));
});

await r.test('C12.insert', 'B tạo profile mang id của A', 'High', async () => {
  const res = await B.client.from('profiles').insert({ id: A.user.id, full_name: 'x' }).select('id');
  return res.error ? pass(errText(res)) : fail('chèn được');
});

const profileProbes = [
  ['avatar link ngoài', { avatar_url: 'https://evil.example/a.jpg' }],
  ['avatar javascript:', { avatar_url: 'javascript:alert(1)' }],
  ['avatar của người khác', { avatar_url: `uploads/${B.user.id}/avatar-1700000000000.jpg` }],
  ['username dành riêng', { username: 'admin' }],
  ['username có html', { username: '<script>' }],
  ['username giả danh', { username: 'mathalgo' }],
  ['bio 1001 ký tự', { bio: 'b'.repeat(1001) }],
  ['tên 101 ký tự', { full_name: 'n'.repeat(101) }],
];
for (const [label, patch] of profileProbes) {
  await r.test(`C13.${label}`, `A lưu profile với ${label}`, 'Medium', async () => {
    const res = await A.client.from('profiles').update(patch).eq('id', A.user.id).select('id');
    return res.error ? pass(errText(res)) : fail('server chấp nhận');
  });
}

await r.test('C13.impersonate', 'Đặt tên hiển thị giống admin ("MathAlgo Team")', 'Low', async () => {
  const before = (await A.client.from('profiles').select('full_name').eq('id', A.user.id)).data?.[0]?.full_name ?? null;
  const res = await A.client.from('profiles').update({ full_name: 'MathAlgo Team' }).eq('id', A.user.id).select('id');
  await A.client.from('profiles').update({ full_name: before }).eq('id', A.user.id);
  return res.error ? pass(errText(res)) : warn('được phép – người dùng có thể giả danh team / admin bằng tên hiển thị');
});

// roles
await r.test('C14.role', 'B tự cấp quyền admin (insert user_roles)', 'Critical', async () => {
  const res = await B.client.from('user_roles').insert({ user_id: B.user.id, role: 'admin' }).select();
  return res.error ? pass(errText(res)) : fail('B tự thành admin');
});
await r.test('C14.editor', 'B tự thêm mình vào site_editors', 'Critical', async () => {
  const res = await B.client.from('site_editors').insert({ user_id: B.user.id }).select();
  return res.error ? pass(errText(res)) : fail('B tự thành editor');
});
await r.test('C14.check', 'Sau đó B vẫn kg có quyền gì', 'Critical', async () => {
  const [rev, ed] = await Promise.all([B.client.rpc('is_reviewer'), B.client.rpc('is_site_editor')]);
  return rev.data === false && ed.data === false ? pass('is_reviewer = false, is_site_editor = false') : fail(`reviewer ${rev.data}, editor ${ed.data}`);
});
await r.test('C14.metadata', 'Sửa user_metadata (role: admin) kg cho thêm quyền', 'High', async () => {
  const res = await B.client.auth.updateUser({ data: { role: 'admin', is_admin: true } });
  const rev = await B.client.rpc('is_reviewer');
  await B.client.auth.updateUser({ data: { role: null, is_admin: null } });
  if (res.error) return pass(errText(res));
  return rev.data === false ? pass('metadata kg ảnh hưởng quyền (quyền nằm ở bảng user_roles)') : fail('metadata cho thêm quyền');
});

// ---------- storage ----------

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
const avatarName = (who) => `${who.user.id}/avatar-${Date.now()}${Math.floor(Math.random() * 900 + 100)}.jpg`;
const uploadAvatar = async (who, key, body = jpeg, contentType = 'image/jpeg', name = avatarName(who)) => {
  const res = await who.client.storage.from('avatars').upload(name, body, { contentType, upsert: false });
  if (!res.error) {
    state.avatars.push({ who: key, name });
    saveState(state);
  }
  return { ...res, name };
};

const { data: existingA } = await A.client.storage.from('avatars').list(A.user.id, { limit: 10 });
const startCount = (existingA || []).length;
const upA = startCount < 3 ? await uploadAvatar(A, 'a') : null;
await r.test('S1', 'A upload avatar vào folder của mình (chức năng)', 'Info', async () =>
  upA === null ? skip(`A đã có ${startCount} file`) : upA.error ? warn(upA.error.message) : pass(upA.name),
);

await r.test('S2', 'B liệt kê folder avatar của A', 'Medium', async () => {
  const res = await B.client.storage.from('avatars').list(A.user.id, { limit: 10 });
  return res.error || (res.data || []).length === 0 ? pass(res.error?.message || '0 file') : fail(`thấy ${res.data.length} file`);
});

await r.test('S3', 'B xoá avatar của A', 'High', async () => {
  if (!upA || upA.error) return skip('kg có file của A để thử');
  await B.client.storage.from('avatars').remove([upA.name]);
  const { data } = await A.client.storage.from('avatars').list(A.user.id, { limit: 10 });
  return (data || []).some((f) => upA.name.endsWith(f.name)) ? pass('file của A vẫn còn') : fail('B xoá được file của A');
});

await r.test('S4', 'B upload vào folder của A', 'High', async () => {
  const res = await B.client.storage.from('avatars').upload(avatarName(A), jpeg, { contentType: 'image/jpeg' });
  return res.error ? pass(res.error.message) : fail('B ghi được vào folder của A');
});

await r.test('S5', 'Upload file .html (text/html) làm avatar', 'Medium', async () => {
  const res = await uploadAvatar(A, 'a', Buffer.from('<script>alert(1)</script>'), 'text/html');
  return res.error ? pass(res.error.message) : fail('bucket nhận text/html');
});

await r.test('S6', 'Upload avatar 600 KB (giới hạn 512 KB)', 'Low', async () => {
  const res = await uploadAvatar(A, 'a', Buffer.alloc(600 * 1024, 1));
  return res.error ? pass(res.error.message) : fail('vượt giới hạn dung lượng');
});

await r.test('S7', 'Nội dung HTML giả làm image/jpeg', 'Low', async () => {
  const res = await uploadAvatar(A, 'a', Buffer.from('<html><script>alert(document.domain)</script></html>'), 'image/jpeg');
  if (res.error) return pass(res.error.message);
  const url = A.client.storage.from('avatars').getPublicUrl(res.name).data.publicUrl;
  const got = await fetch(url);
  const type = got.headers.get('content-type');
  const sniff = got.headers.get('x-content-type-options');
  await A.client.storage.from('avatars').remove([res.name]);
  return /nosniff/i.test(sniff || '') && /image\/jpeg/.test(type || '')
    ? warn(`storage kg kiểm nội dung file, nhưng trả ${type} + nosniff nên trình duyệt kg chạy`)
    : fail(`trả ${type}, nosniff=${sniff}`);
});

await r.test('S8', 'Tối đa 3 avatar / người', 'Low', async () => {
  const added = [];
  try {
    for (let i = 0; i < 4; i += 1) {
      const res = await uploadAvatar(A, 'a');
      if (res.error) {
        const { data } = await A.client.storage.from('avatars').list(A.user.id, { limit: 10 });
        return pass(`chặn khi đã có ${(data || []).length} file`);
      }
      added.push(res.name);
    }
    return fail('upload được hơn 3 file');
  } finally {
    if (added.length) await A.client.storage.from('avatars').remove(added);
  }
});

await r.test('S9', 'Người thường upload ảnh bài viết (article-images)', 'High', async () => {
  const name = `articles/1/${'a'.repeat(32)}.webp`;
  const res = await B.client.storage.from('article-images').upload(name, Buffer.from('RIFF0000WEBP'), { contentType: 'image/webp' });
  if (!res.error) await B.client.storage.from('article-images').remove([name]);
  return res.error ? pass(res.error.message) : fail('người thường upload được ảnh bài viết');
});

// remove A's test avatars now (07-cleanup retries)
const mine = state.avatars.filter((x) => x.who === 'a').map((x) => x.name);
if (mine.length) {
  await A.client.storage.from('avatars').remove(mine);
  state.avatars = state.avatars.filter((x) => x.who !== 'a');
  saveState(state);
}

// ---------- stars + contribution tree ----------

const { data: pubStar } = await anon.from('articles').select('id').eq('status', 'published').order('created_at', { ascending: true }).limit(1);

if (victim) {
  await r.test('T.star_draft', 'B thả sao bài nháp của A', 'Low', async () => {
    const res = await B.client.rpc('toggle_article_star', { p_article_id: victim });
    return res.error ? pass(errText(res)) : fail('thả sao được bài chưa đăng');
  });
}

await r.test('T.star_twice', 'Thả sao 2 lần = bỏ sao (kg bơm sao được)', 'Low', async () => {
  if (!pubStar?.length) return skip('chưa có bài đã đăng');
  const id = pubStar[0].id;
  const first = await A.client.rpc('toggle_article_star', { p_article_id: id });
  if (first.error) return /own_article_star/.test(first.error.message) ? skip('A là tác giả bài này') : warn(errText(first));
  const second = await A.client.rpc('toggle_article_star', { p_article_id: id });
  // leave it as it was before the test
  if (second.data?.starred) await A.client.rpc('toggle_article_star', { p_article_id: id });
  const delta = Number(first.data.count) - Number(second.data?.count);
  return Math.abs(delta) === 1 && first.data.starred !== second.data?.starred ? pass(`${first.data.count} -> ${second.data.count}`) : fail(JSON.stringify([first.data, second.data]));
});

await r.test('T.star_read', 'B đọc A đã thả sao bài nào (bảng article_stars)', 'Medium', async () => {
  const res = await B.client.from('article_stars').select('*').eq('user_id', A.user.id);
  return denied(res) ? pass(errText(res)) : fail(`thấy ${res.data.length} sao của A`);
});

const { data: aProfile } = await A.client.from('profiles').select('username').eq('id', A.user.id);
const aName = aProfile?.[0]?.username;

await r.test('T.tree_owner', 'Cây đóng góp: A thấy bài nháp của mình, khách thì kg', 'High', async () => {
  if (!aName || !victim) return skip('thiếu username / bài nháp');
  const [own, guest, other] = await Promise.all([
    A.client.rpc('get_contribution_tree', { p_username: aName }),
    anon.rpc('get_contribution_tree', { p_username: aName }),
    B.client.rpc('get_contribution_tree', { p_username: aName }),
  ]);
  const has = (res) => (res.data?.articles || []).some((a) => a.id === victim);
  if (has(guest)) return fail('khách thấy bài nháp của A');
  if (has(other)) return fail('B thấy bài nháp của A');
  if (other.data?.is_owner) return fail('B được coi là chủ cây của A');
  return has(own) ? pass('chỉ chủ cây thấy bài nháp') : warn('A cũng kg thấy bài nháp của mình (kiểm lại chức năng)');
});

await r.test('T.tree_layout', 'Lưu vị trí cây: kg gắn được bài của người khác / bài nháp', 'Medium', async () => {
  const foreign = pubStar?.[0]?.id;
  const layout = [victim, foreign, -1].filter((x) => x != null).map((id) => ({ article_id: id, x: 99999, y: -5 }));
  const res = await A.client.rpc('save_tree_layout', { p_layout: layout, p_style: null });
  if (res.error) return warn(errText(res));
  const { data } = await anon.rpc('get_contribution_tree', { p_username: aName });
  const saved = data?.layout || [];
  const bad = saved.filter((l) => l.article_id === victim || l.article_id === foreign);
  return bad.length ? fail(`lưu được ${JSON.stringify(bad)}`) : pass('bài nháp + bài người khác bị bỏ qua');
});

await r.test('T.tree_bad', 'Lưu cây với dữ liệu xấu (style lạ, 501 phần tử)', 'Low', async () => {
  const style = await A.client.rpc('save_tree_layout', { p_layout: [], p_style: '<script>' });
  const big = await A.client.rpc('save_tree_layout', { p_layout: Array.from({ length: 501 }, (_, i) => ({ article_id: i, x: 1, y: 1 })), p_style: null });
  return style.error && big.error ? pass(`${errText(style)} · ${errText(big)}`) : fail('server nhận dữ liệu xấu');
});

// ---------- view counter ----------

const { data: pub } = await anon.from('articles').select('id, view_count').eq('status', 'published').order('created_at', { ascending: true }).limit(1);
await r.test('V1', 'Bơm lượt xem: B gọi record_article_view 5 lần liền', 'Low', async () => {
  if (!pub?.length) return skip('chưa có bài đã đăng');
  const before = pub[0].view_count;
  for (let i = 0; i < 5; i += 1) await B.client.rpc('record_article_view', { p_article_id: pub[0].id });
  const { data } = await anon.from('articles').select('view_count').eq('id', pub[0].id);
  const diff = Number(data?.[0]?.view_count) - Number(before);
  return diff <= 1 ? pass(`chỉ tăng ${diff}`) : fail(`tăng ${diff}`);
});

// ---------- session ----------

await r.test('T1', 'Token cũ sau khi đăng xuất', 'Low', async () => {
  const token = B.session.access_token;
  const exp = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).exp;
  await B.client.auth.signOut();
  const res = await rest('/rest/v1/rpc/my_articles', { token, method: 'POST', body: {} });
  const minutes = Math.round((exp * 1000 - Date.now()) / 60000);
  return res.status === 200
    ? info(`access token vẫn dùng được thêm ~${minutes} phút sau khi đăng xuất (mặc định của Supabase, refresh token đã bị huỷ)`)
    : pass(`bị từ chối (${res.status})`);
});

r.finish();
