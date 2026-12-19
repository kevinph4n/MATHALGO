import React, { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import {
  INPUT_TYPES,
  MAX_IMAGES_PER_ARTICLE,
  deleteImage,
  imageErrorText,
  imageFolder,
  listImages,
  processImageFile,
  publicImageUrl,
  referencedImageNames,
  uploadImage,
} from '../../lib/articleImageUpload';
import styles from '../ArticleImages/styles.module.css';

// ảnh của bài đang viết: up (tự đổi sang webp / GIF động giữ chuyển động, xoá metadata, tên ngẫu nhiên) -> chèn [hình ...] vào chỗ con trỏ
// articleId: null khi bài chưa lưu lần nào -> ensureSaved() lưu nháp trước để có folder articles/<id>
export default function EditorImages({ articleId, content, ensureSaved, onInsert }) {
  const [images, setImages] = useState({ status: 'idle', items: [], errorText: '' });
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const folder = articleId ? imageFolder('articles', articleId) : null;
  const used = referencedImageNames(content);

  const refresh = useCallback(async (target) => {
    if (!target) return;
    setImages((prev) => ({ ...prev, status: 'loading', errorText: '' }));
    try {
      setImages({ status: 'ready', items: await listImages(target), errorText: '' });
    } catch (error) {
      setImages({ status: 'error', items: [], errorText: imageErrorText(error) });
    }
  }, []);

  useEffect(() => {
    refresh(folder);
  }, [folder, refresh]);

  const onFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ''; // chọn lại cùng file vẫn chạy
    if (files.length === 0) return;
    setBusy(true);
    setMessages([]);
    const results = [];
    try {
      const id = articleId || (await ensureSaved());
      const target = imageFolder('articles', id);
      let count = articleId ? images.items.length : 0;
      const snippets = [];
      for (const file of files) {
        try {
          // báo sớm cho dễ hiểu, database vẫn là chỗ chặn thật
          if (count >= MAX_IMAGES_PER_ARTICLE) throw new Error('limit');
          // eslint-disable-next-line no-await-in-loop
          const { blob, width, height } = await processImageFile(file);
          // eslint-disable-next-line no-await-in-loop
          const path = await uploadImage(target, blob);
          const name = path.split('/').pop();
          count += 1;
          snippets.push(`[hình ${name} | ]`);
          results.push({ ok: true, text: `${file.name}: đã up (${width}×${height}, ${Math.round(blob.size / 1024)} KB)` });
        } catch (error) {
          results.push({ ok: false, text: `${file.name}: ${imageErrorText(error)}` });
        }
      }
      if (snippets.length) onInsert(snippets.join('\n\n'));
      refresh(target);
    } catch (error) {
      results.push({ ok: false, text: `Phải lưu nháp được trước khi up ảnh: ${error.message || 'lỗi không rõ'}` });
    }
    setMessages(results);
    setBusy(false);
  };

  const remove = async (name) => {
    if (!window.confirm(used.has(name) ? 'Ảnh này đang được dùng trong bài. Vẫn xoá?' : 'Xoá ảnh này?')) return;
    try {
      await deleteImage(folder, name);
      refresh(folder);
    } catch (error) {
      setMessages([{ ok: false, text: `Xoá thất bại: ${imageErrorText(error)}` }]);
    }
  };

  const count = images.items.length;

  return (
    <details className={styles.panel} open={count > 0 || undefined}>
      <summary className={styles.panelTitle}>
        Ảnh trong bài ({count}/{MAX_IMAGES_PER_ARTICLE})
      </summary>

      <label className={clsx('button button--secondary button--sm', (busy || count >= MAX_IMAGES_PER_ARTICLE) && 'disabled')}>
        {busy ? 'Đang xử lý…' : 'Tải ảnh lên'}
        <input
          type="file"
          accept={INPUT_TYPES.join(',')}
          multiple
          hidden
          disabled={busy || count >= MAX_IMAGES_PER_ARTICLE}
          onChange={onFiles}
        />
      </label>
      <p className={styles.help}>
        PNG, JPG, WebP, GIF. Ảnh được đổi sang WebP, xoá thông tin ẩn (EXIF, vị trí GPS…), thu nhỏ tối đa 1920px và
        đặt tên ngẫu nhiên. GIF động giữ nguyên chuyển động (tối đa 5 MB, 2000px mỗi cạnh), chỉ bỏ phần thông tin ẩn. Up xong, dòng <code>[hình … | ]</code> tự chèn vào chỗ con trỏ: ghi
        chú thích sau dấu <code>|</code>. Chỉ dùng ảnh bạn tự làm hoặc được phép dùng, và ghi nguồn trong chú thích.
        Ảnh không dùng trong bài sẽ bị xoá khi bài được duyệt đăng.
      </p>

      {messages.length > 0 && (
        <ul className={styles.messages}>
          {messages.map((m, i) => (
            <li key={i} className={m.ok ? styles.ok : styles.fail}>
              {m.ok ? '✓ ' : '✗ '}
              {m.text}
            </li>
          ))}
        </ul>
      )}

      {images.status === 'error' && <p className={styles.fail}>{images.errorText}</p>}

      {count > 0 && (
        <ul className={styles.grid}>
          {images.items.map((file) => {
            const snippet = `[hình ${file.name} | ]`;
            const inUse = used.has(file.name);
            return (
              <li key={file.name} className={styles.card}>
                <img className={styles.thumb} src={publicImageUrl(folder, file.name)} alt="" loading="lazy" />
                <span className={inUse ? styles.ok : styles.help}>{inUse ? '✓ đang dùng trong bài' : 'chưa dùng'}</span>
                <div className={styles.actions}>
                  <button type="button" className="button button--secondary button--sm" onClick={() => onInsert(snippet)}>
                    Chèn
                  </button>
                  <button type="button" className="button button--danger button--sm" onClick={() => remove(file.name)}>
                    Xoá
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </details>
  );
}
