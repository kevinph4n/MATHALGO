import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabaseClient';
import useAuthSession from '../components/Auth/useAuthSession';

// tiến độ học ở Góc Học Tập: bài nào đã "Đánh dấu đã hoàn thành"
// - đã đăng nhập: lưu ở bảng lesson_progress trên supabase (supabase/lesson_progress.sql), máy nào cũng thấy
// - chưa đăng nhập: lưu tạm trong trình duyệt (localStorage); đăng nhập vào là tự chuyển lên tài khoản rồi xoá bản tạm
// mã bài = id của doc trong docusaurus (vd cpp-programming/01-basics/lab07-con-tro-voi-mang), đổi id trong front matter là mất tiến độ bài đó

const STORAGE_KEY = 'mathalgo:lessonProgress';
const TABLE = 'lesson_progress';
// giống check trong lesson_progress.sql
const LESSON_ID_RE = /^[A-Za-z0-9_./-]{1,200}$/;

export const isLessonId = (id) => typeof id === 'string' && LESSON_ID_RE.test(id);

function readLocal() {
  try {
    const list = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(list) ? list.filter(isLessonId) : [];
  } catch {
    return [];
  }
}

function writeLocal(ids) {
  try {
    if (ids.length > 0) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // trình duyệt chặn localStorage (chế độ riêng tư...): chỉ giữ trong phiên này
  }
}

const LessonProgressContext = createContext(null);

// bọc cả web (src/theme/Root.js)
export function LessonProgressProvider({ children }) {
  const { session, ready } = useAuthSession();
  const userId = session?.user?.id ?? null;
  // lần render đầu giống lúc build (chưa có gì): kg lệch HTML khi hydrate
  const [state, setState] = useState({ ids: new Set(), loaded: false });

  useEffect(() => {
    if (!ready) return undefined;
    let active = true;

    (async () => {
      const local = readLocal();
      if (!userId || !supabase) {
        if (active) setState({ ids: new Set(local), loaded: true });
        return;
      }

      // vừa đăng nhập: đẩy các bài đã đánh dấu lúc chưa đăng nhập lên tài khoản
      let kept = local;
      if (local.length > 0) {
        const { error } = await supabase
          .from(TABLE)
          .upsert(
            local.map((id) => ({ user_id: userId, lesson_id: id })),
            { onConflict: 'user_id,lesson_id', ignoreDuplicates: true },
          );
        if (!error) {
          writeLocal([]);
          kept = [];
        }
      }

      const { data, error } = await supabase.from(TABLE).select('lesson_id').eq('user_id', userId);
      if (!active) return;
      const remote = error ? [] : (data || []).map((row) => row.lesson_id);
      setState({ ids: new Set([...remote, ...kept]), loaded: true });
    })();

    return () => {
      active = false;
    };
  }, [ready, userId]);

  // đánh dấu / bỏ đánh dấu; cập nhật giao diện ngay, lưu kg được thì trả lại như cũ. trả về true nếu lưu được
  const setDone = useCallback(
    async (lessonId, done) => {
      if (!isLessonId(lessonId)) return false;
      const apply = (value) =>
        setState((prev) => {
          const ids = new Set(prev.ids);
          if (value) ids.add(lessonId);
          else ids.delete(lessonId);
          return { ...prev, ids };
        });
      apply(done);

      if (!userId || !supabase) {
        const ids = new Set(readLocal());
        if (done) ids.add(lessonId);
        else ids.delete(lessonId);
        writeLocal([...ids]);
        return true;
      }

      const { error } = done
        ? await supabase
            .from(TABLE)
            .upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true })
        : await supabase.from(TABLE).delete().eq('user_id', userId).eq('lesson_id', lessonId);
      if (error) {
        apply(!done);
        return false;
      }
      return true;
    },
    [userId],
  );

  const value = useMemo(
    () => ({
      loaded: state.loaded,
      signedIn: Boolean(userId),
      isDone: (lessonId) => state.ids.has(lessonId),
      setDone,
    }),
    [state, userId, setDone],
  );

  return <LessonProgressContext.Provider value={value}>{children}</LessonProgressContext.Provider>;
}

// null khi nằm ngoài provider
export function useLessonProgress() {
  return useContext(LessonProgressContext);
}
