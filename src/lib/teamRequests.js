// giới hạn giống hệt check trong supabase/team_requests.sql
export const TEAM_LIMITS = {
  competitionName: [3, 120],
  summary: [20, 400],
  teammates: [20, 600],
  idea: [20, 1000],
  slots: [1, 10],
};

export const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
export const HTTPS_RE = /^https:\/\/[^\s<>"]+$/;

export const TEAM_DISCLAIMER =
  'MathAlgo chỉ duyệt bài đăng dựa trên tính chính thức của cuộc thi và đường link đăng ký mà người đăng cung cấp. ' +
  'Trước khi liên hệ hay nhận lời vào đội, bạn hãy tự kiểm tra kỹ danh tính của người đăng và tính xác thực của thông tin. ' +
  'MathAlgo không chịu trách nhiệm về việc kết nối, lập đội và quá trình tham gia cuộc thi của các đội.';

export const TEAM_STATUS_LABELS = {
  pending: 'Chờ duyệt',
  approved: 'Đang hiện',
  rejected: 'Chưa được duyệt',
  closed: 'Đã đóng',
};

const ERRORS = {
  not_signed_in: 'Bạn cần đăng nhập trước.',
  need_username: 'Bạn cần đặt username ở trang cá nhân trước.',
  need_confirm: 'Bạn cần xác nhận thông tin là thật trước khi gửi.',
  deadline_passed: 'Hạn đăng ký phải từ hôm nay trở đi.',
  too_many_pending: 'Bạn đang có 3 bài chờ duyệt rồi. Đợi duyệt xong rồi gửi tiếp nha.',
  rate_limited: 'Bạn gửi nhiều quá trong hôm nay rồi, mai gửi tiếp nha.',
  invalid_team_request: 'Có ô chưa đúng định dạng. Bạn kiểm tra lại email, link và độ dài các ô nha.',
  not_reviewer: 'Chỉ admin và reviewer mới duyệt được.',
  need_note: 'Từ chối thì cần ghi lý do cho người đăng.',
  not_pending: 'Bài này không còn chờ duyệt nữa.',
  own_article: 'Bạn không tự duyệt bài của mình được.',
  not_found: 'Không tìm thấy bài này.',
};

export function teamError(error, fallback) {
  const message = String(error?.message || '');
  const code = Object.keys(ERRORS).find((key) => message.includes(key));
  return code ? ERRORS[code] : fallback;
}

// ngày hôm nay theo giờ Việt Nam, đúng dạng mà ô chọn ngày cần
export function todayVN() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

// đổi ngày lưu trong database sang dạng ngày/tháng/năm để hiện lên trang
export function formatDeadline(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''));
  if (!match) return '';
  return `${Number(match[3])}/${Number(match[2])}/${match[1]}`;
}

export function mailtoLink(email, competition) {
  const subject = encodeURIComponent(`[MathAlgo] Ứng tuyển vào đội thi ${competition}`);
  return `mailto:${email}?subject=${subject}`;
}
