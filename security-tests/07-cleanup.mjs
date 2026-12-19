// 07: remove everything the tests created + restore the test profiles
// safe to run many times. only touches the 2 test accounts and rows starting with [SECTEST]
import { hasAccounts, hasSupabase, signIn, reporter, loadState, saveState, removeTestArticles, pass, fail, warn, skip } from './lib.mjs';

const r = reporter('07-cleanup');

if (!hasSupabase() || !hasAccounts()) {
  await r.test('D0', 'Cấu hình', 'Info', async () => skip('thiếu cấu hình'));
  r.finish();
  process.exit();
}

const state = loadState();

for (const key of ['a', 'b']) {
  let who;
  try {
    who = await signIn(key);
  } catch (error) {
    await r.test(`D.${key}`, `Đăng nhập tài khoản ${key.toUpperCase()} để dọn`, 'Info', async () =>
      warn(`${error.message} (bị rate limit thì đợi 5 phút rồi chạy lại: node security-tests/07-cleanup.mjs)`),
    );
    continue;
  }
  const { client, user } = who;

  await r.test(`D1.${key}`, `Xoá bài [SECTEST] của ${key.toUpperCase()}`, 'Info', async () => {
    const { removed, stuck, error } = await removeTestArticles(client);
    if (error) return warn(error.message);
    state.articles = state.articles.filter((s) => s.who !== key);
    return stuck.length ? fail(`còn ${stuck.length} bài kg xoá được (id ${stuck.join(', ')}) – xoá tay trên dashboard`) : pass(`đã xoá ${removed} bài`);
  });

  await r.test(`D2.${key}`, `Xoá avatar test của ${key.toUpperCase()}`, 'Info', async () => {
    const names = state.avatars.filter((x) => x.who === key).map((x) => x.name);
    if (names.length) await client.storage.from('avatars').remove(names);
    state.avatars = state.avatars.filter((x) => x.who !== key);
    return pass(`${names.length} file`);
  });

  await r.test(`D3.${key}`, `Trả lại profile gốc của ${key.toUpperCase()}`, 'Info', async () => {
    const snapshot = state.profiles[key];
    if (!snapshot || Object.keys(snapshot).length === 0) return pass('kg có gì để trả');
    const res = await client.from('profiles').update(snapshot).eq('id', user.id).select('id');
    if (res.error) return warn(res.error.message);
    delete state.profiles[key];
    return pass('đã trả');
  });

  await client.auth.signOut();
}

saveState(state);
r.finish();
