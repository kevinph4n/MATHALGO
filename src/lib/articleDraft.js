// bản nháp giữ tạm trên trình duyệt, phòng lúc mất mạng hoặc lỡ đóng trang
// chỉ tồn tại khi có thay đổi chưa lên server, lưu lên được rồi thì xoá
// gắn với tài khoản để người khác dùng chung máy không thấy bài của mình trong ô soạn

const PREFIX = 'mathalgo:articleDraft';
const key = (userId, id) => `${PREFIX}:${userId || 'anon'}:${id || 'new'}`;

export function readLocalDraft(userId, id) {
  try {
    const data = JSON.parse(window.localStorage.getItem(key(userId, id)) || 'null');
    if (!data || typeof data.at !== 'number' || !data.form || typeof data.form !== 'object') return null;
    return data;
  } catch {
    return null;
  }
}

export function writeLocalDraft(userId, id, { form, collaborators }) {
  try {
    if (!form.title.trim() && !form.content.trim() && !form.abstract.trim()) return false;
    window.localStorage.setItem(key(userId, id), JSON.stringify({ at: Date.now(), form, collaborators }));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalDraft(userId, id) {
  try {
    window.localStorage.removeItem(key(userId, id));
  } catch {
    // trình duyệt chặn localStorage thì cũng không có gì để xoá
  }
}
