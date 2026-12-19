import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import FlipWords from './FlipWords';
import styles from './about.module.css';

// "Tụi mình ___": lật lần lượt, mỗi chữ 1 màu (màu ở about.module.css: .tone_cam / .tone_mint / .tone_lavender)
const TITLE_WORDS = [
  { text: 'là ai?', tone: 'cam' },
  { text: 'làm gì?', tone: 'mint' },
  { text: 'muốn gì?', tone: 'lavender' },
];

// dải chữ chạy ngang (mono, giống dòng [mathematics - algorithms] ở hero)
const TICKER = ['viết bài học thuật', 'học cùng nhau', 'thi đấu', 'làm dự án thật', 'chia sẻ kiến thức', 'toán · tin · ai'];

// ký hiệu toán bay lơ lửng phía sau (chỉ để trang trí)
const GLYPHS = ['∑', '∫', 'π', '∞', 'λ', '∂', '√', '≡', '∀', '∃', '⊂', 'φ'];

// giới thiệu MathAlgo: 2 trang bấm mũi tên qua lại, tới trang cuối bấm tiếp thì quay về trang đầu
const PAGES = [
  {
    title: 'MathAlgo là gì',
    paragraphs: [
      'MathAlgo là cộng đồng dành cho những người muốn hiểu mọi thứ vận hành ra sao, tới tận thuật toán và logic nằm bên dưới. Đó có thể là một bài toán, một hệ thống, một công nghệ đang dùng hằng ngày, hay một chủ đề còn đang tranh luận.',
      'MathAlgo không giới hạn trong kiến thức hàn lâm. Điểm chung của mọi thứ ở đây là cách tiếp cận, đào tới bản chất và lập luận có logic.',
    ],
  },
  {
    title: 'Vì sao có MathAlgo',
    paragraphs: [
      'Người thích tìm hiểu tới tận gốc thì không thiếu, nhưng thường rải rác mỗi người một nơi và ít có chỗ để trao đổi nghiêm túc.',
      'MathAlgo được lập ra để những người như vậy tìm thấy nhau, cùng đào sâu một vấn đề, góp ý cho nhau và lưu lại những gì đã hiểu được.',
    ],
  },
];

// cả 2 trang đều có sẵn trong HTML lúc build (máy tìm kiếm đọc được), xếp chồng lên nhau nên khung cao bằng trang dài nhất,
// bấm qua lại kg làm trang nhảy; trang đang ẩn dùng visibility: hidden nên trình đọc màn hình và phím Tab bỏ qua
function AboutPager() {
  const [page, setPage] = useState(0);
  const go = (step) => setPage((current) => (current + step + PAGES.length) % PAGES.length);

  return (
    <div className={styles.pager}>
      <div className={styles.pages}>
        {PAGES.map((item, i) => (
          <article
            key={item.title}
            className={clsx(styles.page, i === page && styles.pageActive)}
            aria-hidden={i === page ? undefined : true}>
            <h3 className={styles.pageTitle}>{item.title}</h3>
            {item.paragraphs.map((text) => (
              <p key={text} className={styles.body}>
                {text}
              </p>
            ))}
          </article>
        ))}
      </div>

      <div className={styles.pagerBar}>
        <button type="button" className={styles.pagerButton} onClick={() => go(-1)} aria-label="Trang trước">
          ←
        </button>
        <span className={styles.pagerCount} aria-live="polite">
          {page + 1} of {PAGES.length}
        </span>
        <button type="button" className={styles.pagerButton} onClick={() => go(1)} aria-label="Trang sau">
          →
        </button>
      </div>
    </div>
  );
}

// "ở đây bạn có thể": mục tiêu của web, mỗi ý dẫn tới 1 phần của web
const GOALS = [
  {
    no: '01',
    title: 'Viết bài',
    text: 'Đăng bài về Toán, thuật toán, AI, lập trình. Có người duyệt trước khi đăng, lưu đủ mọi phiên bản.',
    link: '/articles',
    tone: 'lavender',
  },
  {
    no: '02',
    title: 'Học',
    text: 'Tài liệu Python, C/C++, dữ liệu… do thành viên tự soạn, kèm bài tập và lời giải. Miễn phí.',
    link: '/professional-documents/',
    tone: 'peach',
  },
  {
    no: '03',
    title: 'Thi đấu & làm dự án',
    text: 'Tìm cuộc thi, lập team, làm dự án thật để có sản phẩm bỏ vào CV.',
    link: '/competitions',
    tone: 'mint',
  },
  {
    no: '04',
    title: 'Kết nối',
    text: 'Gặp những người cùng mê Toán, mê thuật toán, cùng học và cùng làm.',
    link: '/people',
    tone: 'butter',
  },
];

// trang chủ, ngay dưới "Bài viết mới": giới thiệu MathAlgo + mục tiêu của web
// hiệu ứng chỉ bằng CSS (about.module.css), kg cần JS: HTML lúc build đã đủ chữ, máy tìm kiếm đọc được
export default function AboutMathAlgo() {
  return (
    <section className={styles.about} aria-labelledby="about-mathalgo-title">
      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[...TICKER, ...TICKER].map((word, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <span key={i} className={styles.tickerItem}>
              {word}
              <span className={styles.tickerStar}>✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.stage}>
        <div className={styles.glyphs} aria-hidden="true">
          {GLYPHS.map((glyph, i) => (
            <span
              key={glyph}
              className={styles.glyph}
              style={{
                left: `${(i * 37 + 7) % 96}%`,
                top: `${(i * 53 + 11) % 88}%`,
                fontSize: `${2 + (i % 4) * 0.8}rem`,
                animationDuration: `${14 + (i % 5) * 3}s`,
                animationDelay: `${-i * 1.7}s`,
              }}>
              {glyph}
            </span>
          ))}
        </div>

        <div className={styles.inner}>
          <div className={styles.who}>
            <div className={styles.kicker}>[ về mathalgo ]</div>
            <h2 id="about-mathalgo-title" className={styles.title}>
              Tụi mình <FlipWords words={TITLE_WORDS} />
              {/* trình đọc màn hình: đọc 1 câu, kg đọc chữ đang lật */}
              <span className={styles.srOnly}>là ai, làm gì và muốn gì?</span>
            </h2>
            <AboutPager />
          </div>

          <div className={styles.goals}>
            <h3 className={styles.goalsTitle}>Ở MathAlgo, bạn có thể</h3>
            <ol className={styles.goalList}>
              {GOALS.map((goal) => (
                <li key={goal.no} className={styles.goal} data-tone={goal.tone}>
                  <span className={styles.goalNo}>{goal.no}</span>
                  <div className={styles.goalBody}>
                    <Link to={goal.link} className={styles.goalTitle}>
                      {goal.title}
                      <span className={styles.goalArrow} aria-hidden="true">
                        →
                      </span>
                    </Link>
                    <p className={styles.goalText}>{goal.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
