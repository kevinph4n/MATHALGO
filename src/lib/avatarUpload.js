import { supabase } from '../supabaseClient';
import { AVATAR_BUCKET, isUploadedAvatar, uploadObjectName } from './avatars';

// upload rules
export const AVATAR_INPUT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_INPUT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const AVATAR_MIN_PX = 128;
const OUTPUT_PX = 256;
const OUTPUT_MAX_BYTES = 512 * 1024; // = bucket file_size_limit

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('decode'));
    img.src = url;
  });
}

// file -> 256x256 jpeg blob (center crop, white bg, no exif)
export async function processAvatarFile(file) {
  if (!file || !AVATAR_INPUT_TYPES.includes(file.type)) throw new Error('type');
  if (file.size > AVATAR_INPUT_MAX_BYTES) throw new Error('size');

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w < AVATAR_MIN_PX || h < AVATAR_MIN_PX) throw new Error('small');

    const side = Math.min(w, h);
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_PX;
    canvas.height = OUTPUT_PX;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, OUTPUT_PX, OUTPUT_PX);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, OUTPUT_PX, OUTPUT_PX);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    canvas.width = 0; // free canvas memory
    canvas.height = 0;
    if (!blob) throw new Error('decode');
    if (blob.size > OUTPUT_MAX_BYTES) throw new Error('size');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// blob -> 'uploads/<user id>/avatar-<timestamp>.jpg'
export async function uploadAvatar(userId, blob) {
  const name = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(name, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return `uploads/${name}`;
}

// delete own uploads except keepPath
export async function removeOldAvatars(userId, keepPath) {
  if (!supabase || !userId) return;
  const keep = isUploadedAvatar(keepPath) ? uploadObjectName(keepPath) : null;
  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).list(userId, { limit: 100 });
  if (error || !Array.isArray(data)) return;
  const names = data.map((file) => `${userId}/${file.name}`).filter((name) => name !== keep);
  if (names.length > 0) await supabase.storage.from(AVATAR_BUCKET).remove(names);
}
