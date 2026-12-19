// preset avatars (static/img/avatars)

export const AVATARS = [
  'img/avatars/avatar-1.svg',
  'img/avatars/avatar-2.svg',
  'img/avatars/avatar-3.svg',
  'img/avatars/avatar-4.svg',
  'img/avatars/avatar-5.svg',
  'img/avatars/avatar-6.svg',
  'img/avatars/avatar-7.svg',
  'img/avatars/avatar-8.svg',
];

// same rules as db check constraint
export const AVATAR_RE = /^img\/avatars\/[a-z0-9_-]{1,40}\.(svg|png|jpg|jpeg|webp)$/;
// uploads/<user id>/avatar-<timestamp>.jpg (storage bucket avatars)
export const UPLOAD_RE = /^uploads\/[0-9a-f-]{36}\/avatar-\d{10,16}\.jpg$/;

export const AVATAR_BUCKET = 'avatars';

export function isPresetAvatar(path) {
  return typeof path === 'string' && AVATAR_RE.test(path);
}

export function isUploadedAvatar(path) {
  return typeof path === 'string' && UPLOAD_RE.test(path);
}

export function isValidAvatar(path) {
  return isPresetAvatar(path) || isUploadedAvatar(path);
}

export function isOwnUpload(path, userId) {
  return isUploadedAvatar(path) && Boolean(userId) && path.split('/')[1] === userId;
}

// 'uploads/<id>/avatar-1.jpg' -> '<id>/avatar-1.jpg' (object name in the bucket)
export function uploadObjectName(path) {
  return isUploadedAvatar(path) ? path.slice('uploads/'.length) : null;
}
