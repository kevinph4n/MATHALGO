import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import BinaryMoth from '@site/src/components/Home/BinaryMoth';
import styles from './styles.module.css';

// trang 404, con bướm đêm là con bug đầu tiên nên để ở đây là hợp nhất
// class notFoundContent để custom.css ẩn được trang này lúc bài viết hay hồ sơ còn đang tải
export default function NotFoundContent({ className }) {
  return (
    <main className={clsx(styles.page, className, 'notFoundContent')}>
      <div className={styles.text}>
        <div className={styles.kicker}>[ 404 ]</div>
        <h1 className={styles.title}>Không tìm thấy trang</h1>
        <p>Link này sai hoặc trang đã được chuyển đi chỗ khác.</p>
        <div className={styles.actions}>
          <Link className="button button--primary" to="/">
            Về trang chủ
          </Link>
          <Link className="button button--primary button--outline" to="/articles">
            Đọc bài viết
          </Link>
        </div>
      </div>
      <figure className={styles.figure}>
        <BinaryMoth />
        <figcaption>
          Năm 1947, nhóm vận hành máy Harvard Mark II tìm thấy một con bướm đêm kẹt trong rơ le và dán nó vào sổ, ghi là
          con bug đầu tiên tìm được ngoài đời thật.
        </figcaption>
      </figure>
    </main>
  );
}
