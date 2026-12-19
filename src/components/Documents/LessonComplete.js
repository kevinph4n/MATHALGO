import React, { useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import { useLessonProgress } from '../../lib/lessonProgress';
import styles from './lessonComplete.module.css';

// khung xanh cuối mỗi bài học ở Góc Học Tập (gắn vào qua src/theme/DocItem/Footer)
export default function LessonComplete({ lessonId }) {
  const progress = useLessonProgress();
  const location = useLocation();
  const [status, setStatus] = useState('idle'); // 'idle' | 'saving' | 'error'
  if (!progress) return null;

  const done = progress.isDone(lessonId);
  const toggle = async () => {
    setStatus('saving');
    const ok = await progress.setDone(lessonId, !done);
    setStatus(ok ? 'idle' : 'error');
  };
  const busy = !progress.loaded || status === 'saving';

  return (
    <section className={clsx(styles.box, done && styles.boxDone)} aria-label="Tiến độ học">
      <div className={styles.row}>
        <p className={styles.title}>
          {done ? (
            <>
              <span className={styles.check} aria-hidden="true">
                ✓
              </span>
              Đã hoàn thành
            </>
          ) : (
            'Học xong bài này rồi?'
          )}
        </p>
        {done ? (
          <button type="button" className={styles.undo} onClick={toggle} disabled={busy}>
            Bỏ đánh dấu
          </button>
        ) : (
          <button type="button" className={styles.button} onClick={toggle} disabled={busy}>
            Đánh dấu đã hoàn thành
          </button>
        )}
      </div>

      {status === 'error' && (
        <p role="alert" className={styles.error}>
          Chưa lưu được, bạn thử lại nhé.
        </p>
      )}

      {progress.loaded && !progress.signedIn && (
        <p className={styles.note}>
          Tiến độ đang lưu trên trình duyệt này.{' '}
          <Link to={`/login?next=${encodeURIComponent(location.pathname)}`}>Đăng nhập</Link> để giữ tiến độ trên mọi
          thiết bị.
        </p>
      )}
    </section>
  );
}
