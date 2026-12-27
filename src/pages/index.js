import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useAllDocsData} from '@docusaurus/plugin-content-docs/client';
import Layout from '@theme/Layout';
import TypewriterHeading from '../components/Home/TypewriterHeading';
import FlipWordmark from '../components/Home/FlipWordmark';
import MathVortex from '../components/Home/MathVortex';
import {supabase} from '../supabaseClient';
import LatestArticles from '../components/Home/LatestArticles';
import AboutMathAlgo from '../components/Home/AboutMathAlgo';
import styles from './index.module.css';

const DOCS_PLUGIN_ID = 'professional';
const DOCS_BASE = '/professional-documents';

// các phần khác của web
const EXPLORE = [
  {
    title: 'Góc Học Tập',
    description: 'Khóa học và tài liệu về Toán, lập trình và khoa học máy tính, từ nền tảng đến nâng cao.',
    link: `${DOCS_BASE}/`,
  },
  {
    title: 'Cuộc thi',
    description: 'Thông tin các cuộc thi học thuật, công nghệ, tài chính và khởi nghiệp dành cho sinh viên.',
    link: '/competitions',
  },
  {
    title: 'Dự án',
    description: 'Sản phẩm và nghiên cứu do thành viên thực hiện, từ ý tưởng đến triển khai.',
    link: '/projects',
  },
  {
    title: 'People',
    description: 'Đội ngũ điều hành, cố vấn và cộng tác viên của MathAlgo.',
    link: '/people',
  },
];

// tổng số bài học trong Góc Học Tập, tự đếm lúc build. Bài nháp và khóa đang ẩn không được tính
function useLessonCount() {
  const allDocs = useAllDocsData();
  return useMemo(() => {
    const docs = allDocs?.[DOCS_PLUGIN_ID]?.versions?.[0]?.docs || [];
    return docs.filter((doc) => doc.id.includes('/')).length;
  }, [allDocs]);
}

// số bài viết đã đăng (chỉ đếm, kg tải nội dung). null = đang đếm / kg đếm được
function useArticleCount() {
  const [count, setCount] = useState(null);
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    (async () => {
      const {count: total, error} = await supabase
        .from('articles')
        .select('id', {count: 'exact', head: true})
        .eq('status', 'published');
      if (active && !error && typeof total === 'number') setCount(total);
    })();
    return () => {
      active = false;
    };
  }, []);
  return count;
}

function HomepageHeader({lessonCount, articleCount}) {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      {/* title + cta left, newest articles right (stacked on small screens) */}
      <div className={styles.hero}>
        <div className={styles.heroMain}>
          <div className={styles.kicker}>[mathematics - algorithms]</div>
          <TypewriterHeading
            title={siteConfig.title}
            tagline={siteConfig.tagline}
            titleNode={<FlipWordmark first="Math" second="Algo" />}
            titleClassName={styles.heroTitle}
            taglineClassName={styles.heroTagline}
            taglineEffect="glitch"
          />

          {/* nút chính: Bài viết (mục đích chính của web), nút phụ: Góc Học Tập */}
          <div className={styles.ctaRow}>
            <Link to="/articles" className={styles.ctaPrimary}>
              Đọc bài viết →
            </Link>
            <Link to={`${DOCS_BASE}/`} className={styles.ctaSecondary}>
              Bắt đầu học
            </Link>
          </div>

          <ul className={styles.stats}>
            {/* "–" khi chưa đếm xong: giữ chỗ, dòng kg bị nhảy */}
            <li><strong>{articleCount ?? '–'}</strong> bài viết</li>
            {lessonCount > 0 && <li><strong>{lessonCount}</strong> bài học</li>}
            <li><strong>100%</strong> miễn phí</li>
          </ul>
        </div>
        {/* lốc xoáy ký hiệu toán, màn hình rộng nằm bên phải, màn hình nhỏ chìm sau chữ */}
        <div className={styles.newsWrap}>
          <MathVortex />
        </div>
      </div>
    </header>
  );
}

function ExploreSection() {
  return (
    <section className={`${styles.section} ${styles.sectionLast}`}>
      <div className={styles.sectionInner}>
        <h2 className={styles.sectionTitle}>Khám phá thêm</h2>
        <div className={styles.featureGrid}>
          {EXPLORE.map((item) => (
            <Link key={item.link} to={item.link} className={styles.featureCard}>
              <h3 className={styles.featureTitle}>{item.title}</h3>
              <p className={styles.featureText}>{item.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function JoinSection() {
  return (
    <section className={styles.join}>
      <div className={styles.joinInner}>
        <div>
          <h2 className={styles.joinTitle}>Muốn cùng làm MathAlgo?</h2>
          <p className={styles.joinText}>
            Mọi thứ bạn làm ở MathAlgo đều để lại dấu ấn, từ bài viết, bài học cho tới sản phẩm mà cả cộng đồng dùng mỗi
            ngày. Bạn sẽ được làm việc cùng những người bạn và cố vấn có chung định hướng học tập, nghiên cứu và phát triển.
          </p>
          <p className={styles.joinText}>
            <strong>Ứng tuyển</strong> bằng cách gửi CV kèm vài dòng về mong muốn và định hướng phát triển của bạn.
          </p>
        </div>
        <div className={styles.joinActions}>
          <Link to="/people" className={styles.ctaSecondaryDark}>
            Xem đội ngũ
          </Link>
          <Link href="https://www.facebook.com/mathalgo.tth" className={styles.ctaPrimaryDark}>
            Nhắn tụi mình
          </Link>
        </div>
      </div>
    </section>
  );
}

// home page: hero -> tụi mình là ai + mục tiêu -> bài viết mới -> cùng làm MathAlgo -> khám phá thêm
// (giới thiệu đứng trước vì người vào trang chủ đa số là người mới; khi có nhiều bài hay thì có thể đảo lại)
export default function Home() {
  const lessonCount = useLessonCount();
  const articleCount = useArticleCount();

  return (
    <Layout
      title="Cộng đồng Toán, thuật toán và lập trình"
      description="Bài viết học thuật có bình duyệt, khóa học lập trình C/C++ và Python, cuộc thi và dự án dành cho người học Toán và Khoa học Máy tính. Miễn phí.">
      <main className={styles.main}>
        <HomepageHeader lessonCount={lessonCount} articleCount={articleCount} />
        <AboutMathAlgo />
        <LatestArticles />
        <JoinSection />
        <ExploreSection />
      </main>
    </Layout>
  );
}
