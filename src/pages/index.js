import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useAllDocsData} from '@docusaurus/plugin-content-docs/client';
import Layout from '@theme/Layout';
import TypewriterHeading from '../components/Home/TypewriterHeading';
import FlipWordmark from '../components/Home/FlipWordmark';
import BinaryMoth from '../components/Home/BinaryMoth';
import {supabase} from '../supabaseClient';
import LatestArticles from '../components/Home/LatestArticles';
import AboutMathAlgo from '../components/Home/AboutMathAlgo';
import styles from './index.module.css';

const DOCS_PLUGIN_ID = 'professional';
const DOCS_BASE = '/professional-documents';

// khóa học trong Góc Học Tập (folder = thư mục trong professional-documents), chỉ để đếm số khóa học ở hero
// khóa có 0 bài (đang ẩn trong config exclude) kg được tính
const COURSE_FOLDERS = ['python-tutorials', 'cpp-programming', 'developer-toolkit', 'postgresql', 'data-analysis'];

// các phần khác của web
const EXPLORE = [
  {
    title: 'Góc Học Tập',
    description: 'Tài liệu Python, C/C++, dữ liệu do thành viên tự soạn, kèm bài tập và lời giải.',
    link: `${DOCS_BASE}/`,
  },
  {
    title: 'Cuộc thi',
    description: 'Hackathon, lập trình thi đấu và sự kiện để cùng lập team.',
    link: '/competitions',
  },
  {
    title: 'Dự án',
    description: 'Dự án thật của thành viên MathAlgo, có link GitHub để tham khảo.',
    link: '/projects',
  },
  {
    title: 'People',
    description: 'Những người đứng sau MathAlgo: thành viên, cố vấn và người đóng góp.',
    link: '/people',
  },
];

// lessons per course folder, from docs global data
function useLessonCounts() {
  const allDocs = useAllDocsData();
  return useMemo(() => {
    const docs = allDocs?.[DOCS_PLUGIN_ID]?.versions?.[0]?.docs || [];
    const counts = {};
    for (const doc of docs) {
      const slash = doc.id.indexOf('/');
      if (slash === -1) continue; // landing page
      const folder = doc.id.slice(0, slash);
      counts[folder] = (counts[folder] || 0) + 1;
    }
    return counts;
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

function HomepageHeader({courseCount, articleCount}) {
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
            {courseCount > 0 && <li><strong>{courseCount}</strong> khóa học</li>}
            <li><strong>100%</strong> miễn phí</li>
          </ul>
        </div>
        {/* binary moth bên phải (chỉ màn hình rộng). Danh sách bài viết đã chuyển xuống mục "Bài viết mới" */}
        <div className={styles.newsWrap}>
          <BinaryMoth />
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
  const counts = useLessonCounts();
  const courseCount = COURSE_FOLDERS.filter((folder) => counts[folder] > 0).length;
  const articleCount = useArticleCount();

  return (
    <Layout
      title="Trang chủ"
      description="MathAlgo: cộng đồng Toán - Tin của sinh viên HCMUS. Bài viết học thuật, tài liệu Python, C/C++, cuộc thi và dự án, miễn phí.">
      <main className={styles.main}>
        <HomepageHeader courseCount={courseCount} articleCount={articleCount} />
        <AboutMathAlgo />
        <LatestArticles />
        <JoinSection />
        <ExploreSection />
      </main>
    </Layout>
  );
}
