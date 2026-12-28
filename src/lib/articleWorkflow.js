// đăng bài + duyệt bài (same rules as supabase/article_review.sql)
import { withDevDetail } from './devError';

export const TITLE_MAX = 200;
export const CONTENT_MAX = 100000;
export const NOTE_MAX = 3000;
export const ABSTRACT_MAX = 2000;
export const COLLABORATORS_MAX = 5;

// chủ đề người viết được chọn, 'Thông báo' chỉ admin / reviewer
export const AUTHOR_TOPICS = ['Mathematics', 'Mathematical Finance', 'Algorithms', 'AI/ML', 'Programming'];
export const REVIEWER_TOPICS = ['Thông báo', ...AUTHOR_TOPICS];

// khai báo AI (giống supabase/article_declaration.sql)
// label: chữ trong form + đầu bài, help: giải thích trong form
export const AI_USE_OPTIONS = [
  { value: 'none', label: 'Không dùng AI', help: 'Toàn bộ nội dung, lập luận, code do bạn tự làm.' },
  {
    value: 'language',
    label: 'Chỉ sửa câu chữ / dịch',
    help: 'AI chỉ sửa chính tả, diễn đạt hoặc dịch. Ý tưởng, lập luận, chứng minh là của bạn.',
  },
  {
    value: 'assist',
    label: 'Hỗ trợ',
    help: 'AI giúp tìm tài liệu, gợi ý hướng, viết / sửa code hoặc soát lại chứng minh. Nội dung bài do bạn tự viết.',
  },
  {
    value: 'drafting',
    label: 'AI soạn một phần nội dung',
    help: 'Có đoạn văn, chứng minh hoặc code do AI viết ra. Bạn đã kiểm tra lại và chịu trách nhiệm về tính đúng.',
  },
];
export const AI_USE_LABELS = Object.fromEntries(AI_USE_OPTIONS.map((option) => [option.value, option.label]));
export const AI_DETAIL_MAX = 500;
export const TOOLS_DETAIL_MAX = 500;
export const CONTRIBUTION_MIN = 20;
export const CONTRIBUTION_MAX = 1000;

// phiên bản (giống supabase/article_versions.sql)
export const BUMP_OPTIONS = [
  { value: 'patch', label: 'PATCH', help: 'Sửa chính tả, trình bày, không đổi nghĩa.' },
  { value: 'minor', label: 'MINOR', help: 'Thêm mục, ví dụ, nội dung. Không đổi kết luận cũ.' },
  { value: 'major', label: 'MAJOR', help: 'Sửa sai nội dung hoặc đổi kết quả chính. Bản cũ sẽ hiện cảnh báo đỏ.' },
];
export const BUMP_LABELS = { initial: 'Bản đầu', patch: 'PATCH', minor: 'MINOR', major: 'MAJOR' };
export const CHANGELOG_MIN = 10;
export const CHANGELOG_MAX = 500;
export const VERSION_RE = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;

// '1.2.3' + 'minor' -> '1.3.0' (chưa có bản nào -> '1.0.0')
export function nextVersion(current, bump) {
  if (!current || !VERSION_RE.test(current)) return '1.0.0';
  const [major, minor, patch] = current.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  if (bump === 'patch') return `${major}.${minor}.${patch + 1}`;
  return current;
}

// so sánh 2 số phiên bản: <0 | 0 | >0
export function compareVersions(a, b) {
  const pa = String(a ?? '').split('.').map(Number);
  const pb = String(b ?? '').split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff) return diff;
  }
  return 0;
}

// thiếu gì để gửi duyệt ([] = đủ), Thông báo kg cần khai báo
// form.is_revision: bản sửa của bài đã đăng -> cần thêm loại sửa + changelog
export function missingDeclaration(form) {
  const missing = [];
  if (form.is_revision) {
    if (!form.bump) missing.push('Loại sửa (PATCH / MINOR / MAJOR)');
    if (String(form.changelog ?? '').trim().length < CHANGELOG_MIN) missing.push('Changelog');
  }
  if (form.topic === 'Thông báo') return missing;
  if (!String(form.abstract ?? '').trim()) missing.push('Tóm tắt');
  if (!form.ai_use) missing.push('Mức dùng AI');
  if (form.ai_use && form.ai_use !== 'none' && !String(form.ai_detail ?? '').trim()) missing.push('Chi tiết dùng AI');
  if (String(form.contribution ?? '').trim().length < CONTRIBUTION_MIN) missing.push('Tuyên bố đóng góp');
  if (!form.sources_confirmed) missing.push('Cam kết ghi nguồn');
  return missing;
}

// nhãn trạng thái (đổi chữ ở đây)
export const STATUS_LABELS = {
  draft: 'Nháp',
  pending: 'Chờ duyệt',
  returned: 'Bị trả về',
  published: 'Đã đăng',
  retracted: 'Đã rút',
};

export const EDITABLE_STATUSES = ['draft', 'returned'];

// navbar "Duyệt bài viết" refreshes its count when this fires
export const REVIEW_UPDATED_EVENT = 'mathalgo:review-updated';

export function notifyReviewUpdated() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(REVIEW_UPDATED_EVENT));
}

// error code raised by the sql functions -> vietnamese
const ERRORS = {
  not_signed_in: 'Bạn cần đăng nhập để làm việc này.',
  need_username: 'Bạn cần đặt username ở trang cá nhân trước khi đăng bài.',
  bad_title: `Tiêu đề phải có từ 1 đến ${TITLE_MAX} kí tự.`,
  bad_content: 'Nội dung không được để trống và tối đa 100.000 kí tự.',
  bad_topic: 'Chủ đề không hợp lệ. Bạn chọn lại ở ô “Chủ đề” rồi lưu nha.',
  bad_abstract: 'Tóm tắt tối đa 2.000 kí tự.',
  need_abstract: 'Bài cần có phần Tóm tắt trước khi gửi duyệt.',
  need_bump: 'Bản sửa cần chọn loại sửa: PATCH, MINOR hoặc MAJOR.',
  need_changelog: `Bản sửa cần 1 dòng changelog (tối thiểu ${CHANGELOG_MIN} ký tự) ghi rõ sửa gì.`,
  bad_bump: 'Loại sửa không hợp lệ.',
  bad_changelog: `Changelog tối đa ${CHANGELOG_MAX} ký tự.`,
  no_changes: 'Bản sửa chưa khác gì bản đang đăng.',
  need_reason: 'Rút bài thì cần ghi lý do.',
  article_versions_immutable: 'Phiên bản đã đăng không sửa / xoá được.',
  need_declaration: 'Bài cần điền đủ phần Khai báo (mức dùng AI, tuyên bố đóng góp, cam kết ghi nguồn) trước khi gửi duyệt.',
  bad_declaration: 'Phần Khai báo không hợp lệ (quá dài hoặc sai lựa chọn).',
  too_many_drafts: 'Bạn đang có 20 bài chưa đăng. Xoá bớt bài nháp rồi viết tiếp nha.',
  too_many_pending: 'Bạn đang có 5 bài chờ duyệt. Đợi duyệt bớt rồi gửi tiếp nha.',
  locked: 'Bài này hiện không sửa được (có thể đã được gửi duyệt hoặc đã đăng). Bạn tải lại trang thử nha.',
  not_found: 'Không tìm thấy bài viết.',
  not_reviewer: 'Bạn không có quyền duyệt bài.',
  bad_action: 'Thao tác không hợp lệ.',
  need_note: 'Trả bài về thì cần ghi góp ý cho người viết.',
  note_too_long: `Góp ý tối đa ${NOTE_MAX.toLocaleString('vi-VN')} kí tự.`,
  not_pending: 'Bài này không còn chờ duyệt (có thể người khác vừa xử lý). Bạn tải lại trang nha.',
  own_article: 'Bạn không thể tự duyệt bài của mình. Nhờ admin / reviewer khác duyệt nha.',
  reason_too_long: 'Lý do tối đa 500 kí tự.',
  collaborator_self: 'Bạn là tác giả rồi, không cần tự thêm mình vào cộng tác viên.',
  collaborator_not_found: 'Có username cộng tác viên không tồn tại. Bạn kiểm lại danh sách nha.',
  too_many_collaborators: 'Tối đa 5 cộng tác viên.',
  invite_not_found: 'Lời mời này không còn nữa (có thể tác giả đã bỏ bạn khỏi danh sách). Bạn tải lại trang nha.',
  invite_closed: 'Bạn đã từ chối hoặc gỡ tên khỏi bài này rồi. Muốn cộng tác lại thì nhờ tác giả mời lại.',
  id_taken: 'Không khôi phục được vì đã có bài khác dùng id này. Nhắn dev xử lý nha.',
};

export function workflowError(error, fallback) {
  // khoá ngoại: bài đã có phiên bản đăng -> kg xoá được
  if (error?.code === '23503') return 'Bài đã có phiên bản được đăng nên không xoá được. Dùng “Rút bài” thay vì xoá.';
  const code = String(error?.message || '').trim();
  if (ERRORS[code]) return ERRORS[code];
  return withDevDetail(fallback, error);
}
