import { supabase } from '../supabaseClient';
import { withDevDetail } from './devError';

// same rules as supabase/article_images.sql
export const ARTICLE_IMAGE_BUCKET = 'article-images';
export const IMAGE_KINDS = ['articles', 'competitions'];
export const INPUT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const INPUT_MAX_BYTES = 15 * 1024 * 1024; // file chọn từ máy, trước khi xử lý
const OUTPUT_MAX_BYTES = 2 * 1024 * 1024; // ảnh tĩnh (webp) sau khi nén
export const GIF_MAX_BYTES = 5 * 1024 * 1024; // GIF động giữ nguyên (kg nén lại được) = bucket file_size_limit
const GIF_MAX_SIDE = 2000; // GIF động kg thu nhỏ được -> chặn kích thước quá lớn
const GIF_MAX_FRAMES = 600;
const GIF_MAX_TOTAL_PIXELS = 400_000_000; // số khung x diện tích: chặn GIF "bom" làm treo máy người đọc
const MAX_SIDE = 1920; // cạnh dài nhất sau khi thu nhỏ
const MAX_PIXELS = 60_000_000; // chặn ảnh "bom giải nén" làm treo trình duyệt
const QUALITIES = [0.86, 0.76, 0.66, 0.56];

// nghiệp vụ, giống supabase/article_images.sql (database mới là chỗ chặn thật)
export const MAX_IMAGES_PER_ARTICLE = 20;
export const MAX_IMAGES_PER_DAY = 50;

// ảnh tĩnh -> .webp, GIF động -> .gif (supabase/article_images_gif.sql cho phép cả 2)
export const OBJECT_NAME_RE = /^(articles|competitions)\/[0-9]{1,15}\/[0-9a-f]{32}\.(webp|gif)$/;
const FILE_NAME_RE = /^[0-9a-f]{32}\.(webp|gif)$/;

// 32 random hex chars (crypto, kg đoán được)
export function randomImageName(ext = 'webp') {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}.${ext === 'gif' ? 'gif' : 'webp'}`;
}

export function imageFolder(kind, id) {
  const ok = IMAGE_KINDS.includes(kind) && /^[0-9]{1,15}$/.test(String(id));
  return ok ? `${kind}/${id}` : null;
}

// fit inside MAX_SIDE x MAX_SIDE, never upscale
export function fitSize(width, height, maxSide = MAX_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('decode'));
    img.src = url;
  });
}

// ===== GIF động =====
// đi qua canvas thì chỉ còn khung đầu (GIF thành ảnh tĩnh) -> GIF động KHÔNG đổi sang webp.
// Thay vào đó đọc từng khối của file GIF rồi ghép lại 1 file GIF MỚI, chỉ giữ những khối cần để hiển thị:
//   giữ:  đầu file, bảng màu, từng khung hình, thông số khung (thời gian, trong suốt), số lần lặp (NETSCAPE2.0)
//   bỏ:   chú thích (comment), chữ trơn, mọi phần mở rộng lạ, MỌI THỨ sau dấu kết thúc file (chỗ hay giấu dữ liệu)
// File kg đúng cấu trúc GIF -> báo lỗi, kg upload. Trả về { bytes, width, height, frames }.
export function sanitizeGif(input) {
  const src = input instanceof Uint8Array ? input : new Uint8Array(input);
  const out = [];
  let i = 0;
  const need = (n) => {
    if (i + n > src.length) throw new Error('decode');
  };
  const copy = (n) => {
    need(n);
    out.push(src.subarray(i, i + n));
    i += n;
  };
  const tableSize = (packed) => (packed & 0x80 ? 3 * 2 ** ((packed & 0x07) + 1) : 0);
  // chuỗi khối con: [độ dài][dữ liệu]... kết thúc bằng 0
  const subBlocks = (keep) => {
    for (;;) {
      need(1);
      const len = src[i];
      if (keep) copy(len + 1);
      else {
        need(len + 1);
        i += len + 1;
      }
      if (len === 0) return;
    }
  };

  need(13);
  const sig = String.fromCharCode(...src.subarray(0, 6));
  if (sig !== 'GIF87a' && sig !== 'GIF89a') throw new Error('decode');
  const width = src[6] | (src[7] << 8);
  const height = src[8] | (src[9] << 8);
  if (!width || !height) throw new Error('decode');
  out.push(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])); // luôn ghi GIF89a
  i = 6;
  copy(7 + tableSize(src[10])); // kích thước + bảng màu chung

  let frames = 0;
  for (;;) {
    need(1);
    const marker = src[i];
    if (marker === 0x3b) {
      out.push(new Uint8Array([0x3b])); // kết thúc file: phần còn lại bị bỏ
      break;
    }
    if (marker === 0x2c) {
      // 1 khung hình: mô tả (10 byte) + bảng màu riêng + dữ liệu nén
      need(10);
      const packed = src[i + 9];
      copy(10 + tableSize(packed));
      copy(1); // LZW min code size
      subBlocks(true);
      frames += 1;
      if (frames > GIF_MAX_FRAMES) throw new Error('gifFrames');
    } else if (marker === 0x21) {
      need(2);
      const label = src[i + 1];
      if (label === 0xf9) {
        copy(2); // thời gian / trong suốt của khung kế tiếp
        subBlocks(true);
      } else if (label === 0xff) {
        // phần mở rộng ứng dụng: chỉ giữ số lần lặp (NETSCAPE2.0 / ANIMEXTS1.0)
        need(14);
        const app = String.fromCharCode(...src.subarray(i + 3, i + 14));
        const keep = src[i + 2] === 11 && (app === 'NETSCAPE2.0' || app === 'ANIMEXTS1.0');
        if (keep) copy(2);
        else i += 2;
        subBlocks(keep);
      } else {
        i += 2; // chú thích, chữ trơn, phần mở rộng lạ: bỏ
        subBlocks(false);
      }
    } else {
      throw new Error('decode');
    }
  }
  if (frames === 0) throw new Error('decode');

  const bytes = new Uint8Array(out.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of out) {
    bytes.set(part, at);
    at += part.length;
  }
  return { bytes, width, height, frames };
}

async function processGif(file) {
  const { bytes, width, height, frames } = sanitizeGif(await file.arrayBuffer());
  if (frames < 2) return null; // GIF 1 khung = ảnh tĩnh -> đi đường webp như ảnh thường (nhẹ hơn)
  if (Math.max(width, height) > GIF_MAX_SIDE || width * height > MAX_PIXELS) throw new Error('gifSide');
  if (frames * width * height > GIF_MAX_TOTAL_PIXELS) throw new Error('gifFrames');
  if (bytes.length > GIF_MAX_BYTES) throw new Error('gifSize');
  const blob = new Blob([bytes], { type: 'image/gif' });
  // trình duyệt phải giải mã được file đã ghép lại (chắc chắn là ảnh thật)
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('decode');
  } finally {
    URL.revokeObjectURL(url);
  }
  return { blob, width, height, animated: true };
}

function toWebp(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
}

/**
 * file từ máy -> ảnh WebP mới hoàn toàn (GIF động: GIF mới, xem sanitizeGif).
 * Trình duyệt giải mã ảnh thành điểm ảnh rồi vẽ lại lên canvas và nén lại:
 * chỉ còn điểm ảnh, mọi thứ khác trong file gốc (EXIF, GPS, đoạn code giấu ở cuối file...) bị bỏ.
 * File kg phải ảnh thật thì kg giải mã được -> báo lỗi, kg upload.
 */
export async function processImageFile(file) {
  if (!file || !INPUT_TYPES.includes(file.type)) throw new Error('type');
  if (file.size > INPUT_MAX_BYTES) throw new Error('size');

  // GIF động: giữ chuyển động (xem sanitizeGif). GIF 1 khung: như ảnh thường.
  if (file.type === 'image/gif') {
    const gif = await processGif(file);
    if (gif) return gif;
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) throw new Error('decode');
    if (w * h > MAX_PIXELS) throw new Error('pixels');

    let { width, height } = fitSize(w, h);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of QUALITIES) {
        // eslint-disable-next-line no-await-in-loop
        const blob = await toWebp(canvas, quality);
        if (!blob) throw new Error('decode');
        // Safari cũ kg xuất được webp, trả về png -> báo lỗi thay vì upload sai loại
        if (blob.type !== 'image/webp') throw new Error('webp');
        if (blob.size <= OUTPUT_MAX_BYTES) {
          canvas.width = 0;
          canvas.height = 0;
          return { blob, width, height };
        }
      }
      canvas.width = 0;
      canvas.height = 0;
      ({ width, height } = fitSize(width, height, Math.round(Math.max(width, height) * 0.75)));
    }
    throw new Error('size');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function imageErrorText(error) {
  switch (error && error.message) {
    case 'type':
      return 'Chỉ nhận ảnh PNG, JPG, WebP hoặc GIF.';
    case 'size':
      return 'Ảnh quá lớn (tối đa 15 MB trước khi xử lý).';
    case 'pixels':
      return 'Ảnh có kích thước quá lớn, hãy thu nhỏ trước.';
    case 'decode':
      return 'File này không phải ảnh hợp lệ (không đọc được).';
    case 'webp':
      return 'Trình duyệt này không xuất được WebP. Hãy dùng Chrome, Edge hoặc Firefox.';
    case 'gifSize':
      return `GIF động tối đa ${GIF_MAX_BYTES / 1024 / 1024} MB. Hãy giảm kích thước hoặc bớt số khung hình rồi up lại.`;
    case 'gifSide':
      return `GIF động tối đa ${GIF_MAX_SIDE}px mỗi cạnh. Hãy thu nhỏ GIF rồi up lại.`;
    case 'gifFrames':
      return 'GIF này quá nhiều khung hình. Hãy cắt ngắn hoặc thu nhỏ rồi up lại.';
    case 'limit':
      return `Bài này đã đủ ${MAX_IMAGES_PER_ARTICLE} ảnh. Xoá bớt ảnh không dùng rồi up tiếp nha.`;
    default:
      // policy của storage từ chối (kg phải bài nháp của mình / quá giới hạn)
      if (/row-level security|unauthorized|403/i.test(String(error && (error.message || error.statusCode)))) {
        return withDevDetail(
          `Không up được. Chỉ up vào bài nháp (hoặc bị trả về) của chính bạn, tối đa ${MAX_IMAGES_PER_ARTICLE} ảnh / bài và ${MAX_IMAGES_PER_DAY} ảnh / ngày.`,
          error,
        );
      }
      return withDevDetail((error && error.message) || 'Upload thất bại.', error);
  }
}

export async function checkIsEditor() {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('is_site_editor');
  return !error && data === true;
}

export async function uploadImage(folder, blob) {
  const isGif = blob && blob.type === 'image/gif';
  const path = `${folder}/${randomImageName(isGif ? 'gif' : 'webp')}`;
  if (!OBJECT_NAME_RE.test(path)) throw new Error('name');
  const { error } = await supabase.storage
    .from(ARTICLE_IMAGE_BUCKET)
    .upload(path, blob, { contentType: isGif ? 'image/gif' : 'image/webp', cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return path;
}

export async function listImages(folder) {
  const { data, error } = await supabase.storage
    .from(ARTICLE_IMAGE_BUCKET)
    .list(folder, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) throw error;
  return (data || []).filter((file) => FILE_NAME_RE.test(file.name));
}

export async function deleteImage(folder, name) {
  const path = `${folder}/${name}`;
  if (!OBJECT_NAME_RE.test(path)) throw new Error('name');
  const { error } = await supabase.storage.from(ARTICLE_IMAGE_BUCKET).remove([path]);
  if (error) throw error;
}

export function publicImageUrl(folder, name) {
  return supabase.storage.from(ARTICLE_IMAGE_BUCKET).getPublicUrl(`${folder}/${name}`).data.publicUrl;
}

// tên ảnh bài viết đang dùng: [hình ten.webp] / [hình ten.webp | chú thích]
export function referencedImageNames(content) {
  const names = new Set();
  for (const raw of String(content ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const match = /^\[(?:hình|hinh|image)\s+([A-Za-z0-9_.-]{1,100})\s*(?:\|[^\]]*)?\]$/i.exec(raw.trim().normalize('NFC'));
    if (match) names.add(match[1]);
  }
  return names;
}
