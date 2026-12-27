import React from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

// khung bài viết gợi ý, chỉ hiện ở trang soạn bài
const ARTICLE_OUTLINE = [
  { title: 'Tóm tắt', text: 'Vài câu nói bài giải quyết vấn đề gì và kết quả chính là gì, để người đọc biết có nên đọc tiếp.' },
  {
    title: 'Đóng góp và động lực',
    text: 'Vì sao vấn đề này đáng quan tâm, và bài thêm được gì so với những gì đã có, ví dụ một cách nhìn mới hay một chứng minh khác.',
  },
  { title: 'Nội dung', text: 'Phần chính gồm định nghĩa, định lý, chứng minh, ví dụ, code, đi từ nền tảng lên nâng cao.' },
  { title: 'Ứng dụng', text: 'Kiến thức này được dùng ở đâu, trong bài toán hay hệ thống thật nào.' },
  {
    title: 'Câu hỏi mở',
    text: 'Những câu hỏi bài chưa trả lời, để người khác đọc xong viết tiếp. Bài viết tiếp thì trích dẫn lại bài này.',
  },
];

export function ArticleOutline() {
  return (
    <details className={styles.outline}>
      <summary>Khung bài viết (tham khảo)</summary>
      <ol>
        {ARTICLE_OUTLINE.map((part) => (
          <li key={part.title}>
            <strong>{part.title}</strong> {part.text}
          </li>
        ))}
      </ol>
      <p>Khung chỉ để tham khảo, bài của bạn không cần theo đúng từng mục.</p>
    </details>
  );
}

// những gì người viết nhận được. Chỉ ghi điều web đang làm thật, đổi quy định thì sửa ở đây
const PROMISES = [
  {
    title: 'Bài là của bạn',
    text: 'Bài luôn đứng tên bạn và cộng tác viên bạn mời. MathAlgo chỉ đăng lại trên web, bạn vẫn được đăng bài ở nơi khác.',
  },
  {
    title: 'Có bằng chứng thời gian',
    text: 'Mỗi bản đã đăng được khoá cứng, kèm ngày giờ và mã SHA-256. Ai chép lại thì bạn có thứ để đối chiếu.',
  },
  {
    title: 'Trích dẫn được',
    text: 'Mỗi phiên bản có link cố định và mẫu trích dẫn BibTeX, dùng được trong CV, hồ sơ học bổng hay bài viết khác.',
  },
  {
    title: 'Không bị từ chối im lặng',
    text: 'Bài chưa đạt được trả về kèm góp ý cụ thể để bạn sửa và gửi lại. Tên người duyệt hiện công khai.',
  },
  {
    title: 'Không mất bài đang viết',
    text: 'Bản nháp tự lưu mỗi 2 phút. Mất mạng hay lỡ đóng trang thì bản mới nhất vẫn còn trên máy bạn.',
  },
  {
    title: 'Đóng góp được ghi lại',
    text: 'Bài đã đăng hiện ở hồ sơ công khai, tính vào huy hiệu và cây đóng góp của bạn.',
  },
];

export function WriterPromises() {
  return (
    <section className={styles.promises} aria-labelledby="writer-promises-title">
      <h2 id="writer-promises-title" className={styles.sectionTitle}>
        Khi bạn viết ở MathAlgo
      </h2>
      <ul>
        {PROMISES.map((item) => (
          <li key={item.title}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      <p className={styles.promisesNote}>
        Muốn biết MathAlgo lưu thông tin gì của bạn thì xem <Link to="/privacy">Chính sách bảo mật</Link>.
      </p>
    </section>
  );
}
