import React, { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import {
  INPUT_TYPES,
  deleteImage,
  imageErrorText,
  imageFolder,
  listImages,
  processImageFile,
  publicImageUrl,
  uploadImage,
} from '../../lib/articleImageUpload';
import styles from './styles.module.css';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" className="button button--secondary button--sm" onClick={copy}>
      {copied ? 'Đã copy' : 'Copy'}
    </button>
  );
}

// kho ảnh của 1 bài: upload (tự đổi sang webp / GIF động giữ chuyển động, xóa metadata, tên ngẫu nhiên), xem, copy cú pháp, xóa
export default function ImageManager() {
  const [kind, setKind] = useState('articles');
  const [idText, setIdText] = useState('');
  const [folder, setFolder] = useState(null);
  const [images, setImages] = useState({ status: 'idle', items: [], errorText: '' });
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (target) => {
    setImages((prev) => ({ ...prev, status: 'loading', errorText: '' }));
    try {
      setImages({ status: 'ready', items: await listImages(target), errorText: '' });
    } catch (error) {
      setImages({ status: 'error', items: [], errorText: error.message || 'Không tải được danh sách ảnh.' });
    }
  }, []);

  useEffect(() => {
    if (folder) refresh(folder);
  }, [folder, refresh]);

  const open = (event) => {
    event.preventDefault();
    setMessages([]);
    setFolder(imageFolder(kind, idText.trim()));
  };

  const onFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ''; // chọn lại cùng file vẫn chạy
    if (!folder || files.length === 0) return;
    setBusy(true);
    const results = [];
    for (const file of files) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const { blob, width, height } = await processImageFile(file);
        // eslint-disable-next-line no-await-in-loop
        const path = await uploadImage(folder, blob);
        results.push({ ok: true, text: `${file.name} → ${path.split('/').pop()} (${width}×${height}, ${Math.round(blob.size / 1024)} KB)` });
      } catch (error) {
        results.push({ ok: false, text: `${file.name}: ${imageErrorText(error)}` });
      }
    }
    setMessages(results);
    setBusy(false);
    refresh(folder);
  };

  const remove = async (name) => {
    try {
      await deleteImage(folder, name);
      refresh(folder);
    } catch (error) {
      setMessages([{ ok: false, text: `Xóa thất bại: ${error.message || name}` }]);
    }
  };

  return (
    <div>
      <form className={styles.picker} onSubmit={open}>
        <label className={styles.field}>
          <span>Loại bài</span>
          <select className={styles.input} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="articles">Article</option>
            <option value="competitions">Competition</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>ID bài (số trong link ?id=...)</span>
          <input
            className={styles.input}
            inputMode="numeric"
            pattern="[0-9]{1,15}"
            required
            value={idText}
            onChange={(e) => setIdText(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="vd 3"
          />
        </label>
        <button type="submit" className="button button--primary">
          Mở kho ảnh
        </button>
      </form>

      {folder && (
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>
            Kho ảnh: <code>{folder}</code>
          </h2>

          <label className={clsx('button button--primary', busy && 'disabled')}>
            {busy ? 'Đang xử lý...' : 'Chọn ảnh từ máy'}
            <input
              type="file"
              accept={INPUT_TYPES.join(',')}
              multiple
              hidden
              disabled={busy}
              onChange={onFiles}
            />
          </label>
          <p className={styles.help}>
            Ảnh được tự đổi sang WebP, xóa metadata (EXIF, vị trí GPS...), thu nhỏ tối đa 1920px và đặt tên ngẫu nhiên.
            GIF động giữ nguyên chuyển động (tối đa 5 MB, 2000px mỗi cạnh), chỉ bỏ phần thông tin ẩn.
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

          {images.status === 'loading' && <p className={styles.help}>Đang tải danh sách ảnh...</p>}
          {images.status === 'error' && <p className={styles.fail}>{images.errorText}</p>}
          {images.status === 'ready' && images.items.length === 0 && (
            <p className={styles.help}>Bài này chưa có ảnh nào.</p>
          )}

          {images.status === 'ready' && images.items.length > 0 && (
            <ul className={styles.grid}>
              {images.items.map((file) => {
                const snippet = `[hình ${file.name}]`;
                return (
                  <li key={file.name} className={styles.card}>
                    <img className={styles.thumb} src={publicImageUrl(folder, file.name)} alt="" loading="lazy" />
                    <code className={styles.snippet}>{snippet}</code>
                    <div className={styles.actions}>
                      <CopyButton text={snippet} />
                      <button type="button" className="button button--danger button--sm" onClick={() => remove(file.name)}>
                        Xóa
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
