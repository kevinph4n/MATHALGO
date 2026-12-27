// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';
import {Buffer} from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process'; 
 
// supabase public config: env -> customFields (url + anon key only)
// .env loader (any node version), never overrides existing env
function loadDotEnv() {
  const file = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(file)) {
    const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).replace(/^export\s+/, '').trim();
      let value = line.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
    return file;
  }
  return null;
}

const loadedEnvFile = loadDotEnv();

// supabase url -> origin
/** @param {string | undefined} raw */
function normalizeSupabaseUrl(raw) {
  if (!raw) return '';
  try {
    const url = new URL(String(raw).trim());
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !isLocal) return '';
    return url.origin;
  } catch {
    return '';
  }
}

// build guard: no secret key in client config
/** @param {string} key */
function assertPublicKey(key) {
  if (!key) return;
  let role = '';
  try {
    const payloadPart = key.split('.')[1] || '';
    const decoded = Buffer.from(payloadPart, 'base64url').toString('utf8');
    role = JSON.parse(decoded).role;
  } catch {
    // not a jwt (sb_publishable_...), prefix check below
  }
  if (role === 'service_role' || key.startsWith('sb_secret_')) {
    throw new Error(
      'SECURITY: a Supabase SECRET key (service_role) was found in the website env. ' +
        'Never ship it to the browser. Use the public anon / publishable key instead.',
    );
  }
}

const supabaseUrl = normalizeSupabaseUrl(
  process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL,
);
const supabaseAnonKey = (
  process.env.REACT_APP_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

assertPublicKey(supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    `[supabase] REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY are missing or invalid – login is disabled. ` +
      `(.env file: ${loadedEnvFile || 'NOT FOUND in ' + process.cwd()})`,
  );
} else {
  console.log(`[supabase] Login enabled – project ${supabaseUrl}`);
}

// posthog (analytics): project token phc_... is public, personal api key phx_... is SECRET
const posthogKey = (process.env.POSTHOG_KEY || '').trim();
const posthogHost = normalizeSupabaseUrl(process.env.POSTHOG_HOST) || 'https://us.i.posthog.com';
if (posthogKey && !posthogKey.startsWith('phc_')) {
  throw new Error(
    'POSTHOG_KEY must be the public Project token (phc_...). Never put a personal API key (phx_...) in the website env.',
  );
}
console.log(posthogKey ? `[posthog] analytics enabled – ${posthogHost}` : '[posthog] POSTHOG_KEY missing – analytics off');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'MathAlgo',
  tagline: 'Understand the system. Then build it.',
  favicon: 'img/logo.jpg',

  // public values only (rls protects data)
  customFields: {
    supabaseUrl,
    supabaseAnonKey,
    posthogKey,
    posthogHost,
  },

  // analytics (src/clientModules/posthog.js): off without POSTHOG_KEY and on localhost
  clientModules: ['./src/clientModules/posthog.js'],

  // web chạy ở www (mathalgo.com tự chuyển sang www): canonical / sitemap / og:url phải trỏ đúng www
  url: 'https://www.mathalgo.com',
  baseUrl: '/',
  organizationName: 'kevinph4n',
  projectName: 'mathandcomputerscience',

  onBrokenLinks: 'warn',
  // moved here since 3.9
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // vi: built-in theme labels (next/previous, on this page, ...) in vietnamese
  i18n: {
    defaultLocale: 'vi',
    locales: ['vi'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        // no default docs / blog
        docs: false,
        blog: false,
        // sitemap cho Google: bỏ trang riêng tư / trang cần ?id= (vào thẳng kg có nội dung)
        sitemap: {
          ignorePatterns: [
            '/articles/write',
            '/articles/review',
            '/articles/deleted',
            '/articles/images',
            '/articles/starred',
            '/articles/read',
            '/competitions/read',
            '/competition',
            '/people/member',
            '/profile',
            '/login',
            '/reset-password',
            '/roadmap',
            // bản cũ của bài viết vẫn mở và trích dẫn được, chỉ không đưa vào sitemap vì trùng nội dung
            '/articles/*/v/**',
          ],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  // font của theme (Inter, Inter Tight, Literata, Space Mono: đều có tiếng Việt)
  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@700;800&family=Literata:opsz,wght@7..72,400;7..72,500&family=Space+Mono:wght@400;700&display=swap',
      type: 'text/css',
    },
  ],
  headTags: [
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.googleapis.com'}},
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous'}},
    // bài chưa có trang tĩnh và trang hồ sơ đi qua 404.html, nên lúc JS chưa tải xong sẽ thấy chữ Không tìm thấy trang
    // script này chạy trước khi vẽ trang, ẩn chữ đó đi, src/theme/NotFound gỡ class ra khi đã biết trang nào
    {
      tagName: 'script',
      attributes: {},
      innerHTML:
        "(function(){try{var p=location.pathname;if(/^\\/articles\\/\\d{1,15}(\\/v\\/[^/]+)?\\/?$/.test(p)||/^\\/[A-Za-z0-9][A-Za-z0-9_-]{1,28}[A-Za-z0-9]\\/?$/.test(p)){document.documentElement.classList.add('route-pending')}}catch(e){}})();",
    },
  ],

  plugins: [
    // trang tĩnh cho bài viết đã đăng (/articles, /articles/<id>, /articles/<id>/v/<bản>, /articles/archive)
    // lúc build tải bài từ Supabase bằng anon key, chỉ đọc. Giải thích: notes/ARTICLES_STATIC.md
    './plugins/articles-static',
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'professional',
        path: 'professional-documents',
        routeBasePath: 'professional-documents',
        sidebarPath: './sidebarsProfessionalDocuments.js',
        // tạm ẩn (chưa đủ nội dung): xóa dòng tương ứng để hiện lại
        // 4 dòng đầu = mặc định của docusaurus, giữ nguyên
        exclude: [
          '**/_*.{js,jsx,ts,tsx,md,mdx}',
          '**/_*/**',
          '**/*.test.{js,jsx,ts,tsx}',
          '**/__tests__/**',
          'postgresql/**',
          'data-analysis/**',
        ],
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // ảnh hiện khi share link lên Facebook, Zalo
      image: 'img/og-mathalgo.png',
      colorMode: {
        defaultMode: 'dark',
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'MathAlgo',
        logo: {
          alt: 'MathAlgo logo',
          // cropped logo: black text on light theme, white text on dark theme
          src: 'img/mathalgo_logo_nav_black.png',
          srcDark: 'img/mathalgo_logo_nav.png',
        },
        items: [
          // Bài viết đứng đầu (mục đích chính của web), Góc Học Tập thứ 2
          {
            to: '/articles',
            label: 'Bài viết',
            position: 'left',
          },
          {
            type: 'docSidebar',
            sidebarId: 'PDSidebar',
            docsPluginId: 'professional',
            position: 'left',
            label: 'Góc Học Tập',
          },
/*          {
            to: '/roadmap',
            label: 'Roadmap',
            position: 'left',
          },
*/        {
            to: '/competitions',
            label: 'Cuộc thi',
            position: 'left',
          },
          {
            to: '/projects',
            label: 'Dự án',
            position: 'left',
          },
          {
            to: '/people',
            label: 'People',
            position: 'left',
          },
          // Leaderboard: tạm ẩn (ít người dùng thì bảng xếp hạng trông vắng), trang /leaderboard vẫn còn
          {
            // "Duyệt bài viết": chỉ hiện với admin / reviewer
            type: 'custom-reviewLink',
            position: 'left',
          },
          {
            href: 'https://www.facebook.com/mathalgo.tth',
            label: 'Facebook',
            position: 'right',
          },
          {
            type: 'custom-notifications',
            position: 'right',
          },
          {
            type: 'custom-authButton',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Học',
            items: [
              {label: 'Bài viết', to: '/articles'},
              {label: 'Góc Học Tập', to: '/professional-documents/'},
              // {label: 'Roadmap', to: '/roadmap'}, // tạm ẩn giống navbar
            ],
          },
          {
            title: 'Cộng đồng',
            items: [
              {label: 'Cuộc thi', to: '/competitions'},
              {label: 'Dự án', to: '/projects'},
              {label: 'People', to: '/people'},
              // {label: 'Leaderboard', to: '/leaderboard'}, // tạm ẩn giống navbar
            ],
          },
          {
            title: 'Liên hệ',
            items: [
              {label: 'Facebook', href: 'https://www.facebook.com/mathalgo.tth'},
              {label: 'Chính sách bảo mật', to: '/privacy'},
            ],
          },
        ],
        // disclaimer lives here (was the first line of the home manifesto)
        copyright: `Copyright © ${new Date().getFullYear()} MathAlgo. Nội dung do thành viên MathAlgo tự soạn, không đại diện cho Khoa Toán - Tin học hay Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;