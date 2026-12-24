import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabaseClient';
import useAuthSession from '../components/Auth/useAuthSession';

// Ghi chú & highlight cá nhân khi đọc Góc Học Tập và Bài viết
// - đã đăng nhập: lưu ở bảng reading_notes trên Supabase (supabase/reading_notes.sql), đồng bộ mọi thiết bị
// - chưa đăng nhập: lưu tạm trên trình duyệt (localStorage); đăng nhập vào là tự chuyển lên tài khoản rồi xoá bản tạm
// target_id: 'doc:<id>' (Góc Học Tập) hoặc 'article:<id>' (Bài viết)

export const READING_NOTE_COLORS = [
  { key: 'butter', label: 'Vàng bơ' },
  { key: 'lavender', label: 'Oải hương' },
  { key: 'mint', label: 'Bạc hà' },
  { key: 'peach', label: 'Đào' },
  { key: 'sky', label: 'Xanh trời' },
];

export const DEFAULT_NOTE_COLOR = 'butter';

const VALID_COLORS = new Set(READING_NOTE_COLORS.map((c) => c.key));
const TARGET_ID_RE = /^(doc|article):[A-Za-z0-9_./@-]{1,200}$/;
const STORAGE_KEY = 'mathalgo:readingNotes:v1';
const TABLE = 'reading_notes';

export const isValidTargetId = (id) => typeof id === 'string' && TARGET_ID_RE.test(id);
export const normalizeColor = (color) => (VALID_COLORS.has(color) ? color : DEFAULT_NOTE_COLOR);

function makeLocalId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeRow(row) {
  if (!row || !isValidTargetId(row.target_id)) return null;
  const exact = typeof row.exact === 'string' ? row.exact : '';
  if (!exact.trim()) return null;
  const note = typeof row.note === 'string' && row.note.trim() ? row.note.trim().slice(0, 4000) : null;
  const rawNum = Number(row.note_number);
  const noteNumber = note && Number.isInteger(rawNum) && rawNum > 0 ? rawNum : null;
  return {
    id: String(row.id || makeLocalId()),
    target_id: row.target_id,
    exact: exact.slice(0, 5000),
    prefix: typeof row.prefix === 'string' ? row.prefix.slice(0, 120) : '',
    suffix: typeof row.suffix === 'string' ? row.suffix.slice(0, 120) : '',
    fallback_start:
      Number.isInteger(row.fallback_start) && row.fallback_start >= 0 ? row.fallback_start : null,
    color: normalizeColor(row.color),
    note,
    note_number: noteNumber,
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || row.created_at || new Date().toISOString(),
  };
}

function readAllLocal() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRow).filter(Boolean);
  } catch {
    return [];
  }
}

function writeAllLocal(rows) {
  try {
    if (rows.length > 0) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // trình duyệt chặn localStorage (chế độ riêng tư...): chỉ giữ trong phiên này
  }
}

function nextNoteNumber(items) {
  let max = 0;
  for (const item of items) {
    if (Number.isInteger(item.note_number) && item.note_number > max) {
      max = item.note_number;
    }
  }
  return max + 1;
}

function sortItems(items) {
  return [...items].sort((a, b) => {
    const ta = Date.parse(a.created_at) || 0;
    const tb = Date.parse(b.created_at) || 0;
    if (ta !== tb) return ta - tb;
    return String(a.id).localeCompare(String(b.id));
  });
}

// di chuyển toàn bộ ghi chú lưu tạm trên trình duyệt lên tài khoản 1 lần sau khi đăng nhập
const migratedUsers = new Set();

async function migrateLocalToSupabase(userId) {
  if (!userId || !supabase || migratedUsers.has(userId)) return;
  const localRows = readAllLocal();
  if (localRows.length === 0) {
    migratedUsers.add(userId);
    return;
  }

  // tránh trùng số thứ tự nếu trên Supabase đã có sẵn ghi chú cho cùng bài
  const targets = [...new Set(localRows.map((r) => r.target_id))];
  const { data: existingRows, error: fetchErr } = await supabase
    .from(TABLE)
    .select('target_id, note_number, exact, prefix, suffix, note')
    .eq('user_id', userId)
    .in('target_id', targets);

  if (fetchErr) return;

  const maxNumByTarget = new Map();
  const existingKeys = new Set();
  for (const row of existingRows || []) {
    const cur = maxNumByTarget.get(row.target_id) || 0;
    if (Number.isInteger(row.note_number) && row.note_number > cur) {
      maxNumByTarget.set(row.target_id, row.note_number);
    }
    existingKeys.add(`${row.target_id}\n${row.exact}\n${row.prefix}\n${row.suffix}\n${row.note || ''}`);
  }

  const toInsert = [];
  for (const row of sortItems(localRows)) {
    const key = `${row.target_id}\n${row.exact}\n${row.prefix}\n${row.suffix}\n${row.note || ''}`;
    if (existingKeys.has(key)) continue;
    let noteNumber = null;
    if (row.note) {
      const next = (maxNumByTarget.get(row.target_id) || 0) + 1;
      maxNumByTarget.set(row.target_id, next);
      noteNumber = next;
    }
    toInsert.push({
      user_id: userId,
      target_id: row.target_id,
      exact: row.exact,
      prefix: row.prefix,
      suffix: row.suffix,
      fallback_start: row.fallback_start,
      color: row.color,
      note: row.note,
      note_number: noteNumber,
      created_at: row.created_at,
      updated_at: row.updated_at,
    });
  }

  if (toInsert.length > 0) {
    const { error: insertErr } = await supabase.from(TABLE).insert(toInsert);
    if (insertErr) return;
  }

  writeAllLocal([]);
  migratedUsers.add(userId);
}

// hook quản lý highlight & ghi chú của 1 bài học / bài viết
export function useReadingNotes(targetId) {
  const { session, ready } = useAuthSession();
  const userId = session?.user?.id ?? null;
  const validTarget = isValidTargetId(targetId);

  const [state, setState] = useState({ items: [], loaded: false, error: '' });

  useEffect(() => {
    if (!ready || !validTarget) return undefined;
    let active = true;
    setState({ items: [], loaded: false, error: '' });

    (async () => {
      if (!userId || !supabase) {
        const local = sortItems(readAllLocal().filter((r) => r.target_id === targetId));
        if (active) setState({ items: local, loaded: true, error: '' });
        return;
      }

      await migrateLocalToSupabase(userId);
      const { data, error } = await supabase
        .from(TABLE)
        .select('id, target_id, exact, prefix, suffix, fallback_start, color, note, note_number, created_at, updated_at')
        .eq('user_id', userId)
        .eq('target_id', targetId)
        .order('created_at', { ascending: true });

      if (!active) return;
      if (error) {
        // Fallback hiển thị local nếu mạng hoặc bảng chưa sẵn sàng
        const local = sortItems(readAllLocal().filter((r) => r.target_id === targetId));
        setState({
          items: local,
          loaded: true,
          error: 'Chưa đồng bộ được với tài khoản (kiểm tra bảng reading_notes trên Supabase).',
        });
        return;
      }

      const remote = sortItems((data || []).map(normalizeRow).filter(Boolean));
      setState({ items: remote, loaded: true, error: '' });
    })();

    return () => {
      active = false;
    };
  }, [ready, userId, targetId, validTarget]);

  // thêm highlight hoặc note mới; trả về item đã lưu hoặc null nếu lỗi
  const createItem = useCallback(
    async ({ exact, prefix = '', suffix = '', fallback_start = null, color = DEFAULT_NOTE_COLOR, note = '' }) => {
      if (!validTarget) return null;
      const trimmedExact = String(exact || '');
      if (!trimmedExact.trim()) return null;
      const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 4000) : null;
      const cleanColor = normalizeColor(color);
      const now = new Date().toISOString();

      let createdLocal = null;
      let assignedNumber = null;
      setState((prev) => {
        assignedNumber = cleanNote ? nextNoteNumber(prev.items) : null;
        createdLocal = normalizeRow({
          id: makeLocalId(),
          target_id: targetId,
          exact: trimmedExact,
          prefix,
          suffix,
          fallback_start,
          color: cleanColor,
          note: cleanNote,
          note_number: assignedNumber,
          created_at: now,
          updated_at: now,
        });
        if (!createdLocal) return prev;
        return { ...prev, items: sortItems([...prev.items, createdLocal]), error: '' };
      });

      if (!createdLocal) return null;

      if (!userId || !supabase) {
        const all = readAllLocal();
        writeAllLocal([...all, createdLocal]);
        return createdLocal;
      }

      const payload = {
        user_id: userId,
        target_id: targetId,
        exact: createdLocal.exact,
        prefix: createdLocal.prefix,
        suffix: createdLocal.suffix,
        fallback_start: createdLocal.fallback_start,
        color: createdLocal.color,
        note: createdLocal.note,
        note_number: createdLocal.note_number,
        created_at: createdLocal.created_at,
        updated_at: createdLocal.updated_at,
      };

      const { data, error } = await supabase
        .from(TABLE)
        .insert(payload)
        .select('id, target_id, exact, prefix, suffix, fallback_start, color, note, note_number, created_at, updated_at')
        .single();

      if (error || !data) {
        setState((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== createdLocal.id),
          error: 'Không lưu được ghi chú. Bạn thử lại nhé.',
        }));
        return null;
      }

      const saved = normalizeRow(data);
      setState((prev) => ({
        ...prev,
        items: sortItems(prev.items.map((item) => (item.id === createdLocal.id ? saved : item))),
      }));
      return saved;
    },
    [targetId, userId, validTarget],
  );

  // cập nhật màu và/hoặc nội dung note
  const updateItem = useCallback(
    async (id, patch) => {
      if (!id) return null;
      let previousItem = null;
      let updatedItem = null;
      const now = new Date().toISOString();

      setState((prev) => {
        const idx = prev.items.findIndex((it) => it.id === id);
        if (idx === -1) return prev;
        previousItem = prev.items[idx];
        const nextColor = patch.color !== undefined ? normalizeColor(patch.color) : previousItem.color;
        const hasNotePatch = patch.note !== undefined;
        const nextNote = hasNotePatch
          ? typeof patch.note === 'string' && patch.note.trim()
            ? patch.note.trim().slice(0, 4000)
            : null
          : previousItem.note;

        let nextNumber = previousItem.note_number;
        if (nextNote && !nextNumber) {
          nextNumber = nextNoteNumber(prev.items);
        } else if (!nextNote) {
          nextNumber = null;
        }

        updatedItem = {
          ...previousItem,
          color: nextColor,
          note: nextNote,
          note_number: nextNumber,
          updated_at: now,
        };
        const items = [...prev.items];
        items[idx] = updatedItem;
        return { ...prev, items, error: '' };
      });

      if (!updatedItem) return null;

      if (!userId || !supabase) {
        const all = readAllLocal().map((it) => (it.id === id ? updatedItem : it));
        writeAllLocal(all);
        return updatedItem;
      }

      const { error } = await supabase
        .from(TABLE)
        .update({
          color: updatedItem.color,
          note: updatedItem.note,
          note_number: updatedItem.note_number,
          updated_at: updatedItem.updated_at,
        })
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        setState((prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.id === id ? previousItem : it)),
          error: 'Không cập nhật được ghi chú. Bạn thử lại nhé.',
        }));
        return null;
      }
      return updatedItem;
    },
    [userId],
  );

  const deleteItem = useCallback(
    async (id) => {
      if (!id) return false;
      let removed = null;
      setState((prev) => {
        removed = prev.items.find((it) => it.id === id) || null;
        if (!removed) return prev;
        return { ...prev, items: prev.items.filter((it) => it.id !== id), error: '' };
      });
      if (!removed) return false;

      if (!userId || !supabase) {
        writeAllLocal(readAllLocal().filter((it) => it.id !== id));
        return true;
      }

      const { error } = await supabase.from(TABLE).delete().eq('id', id).eq('user_id', userId);
      if (error) {
        setState((prev) => ({
          ...prev,
          items: sortItems([...prev.items, removed]),
          error: 'Không xoá được ghi chú. Bạn thử lại nhé.',
        }));
        return false;
      }
      return true;
    },
    [userId],
  );

  const clearError = useCallback(() => {
    setState((prev) => (prev.error ? { ...prev, error: '' } : prev));
  }, []);

  return useMemo(
    () => ({
      items: state.items,
      loaded: state.loaded,
      error: state.error,
      signedIn: Boolean(userId),
      createItem,
      updateItem,
      deleteItem,
      clearError,
    }),
    [state, userId, createItem, updateItem, deleteItem, clearError],
  );
}
