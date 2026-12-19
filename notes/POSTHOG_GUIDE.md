# PostHog cho mathalgo.com

guide gắn PostHog (analytics, funnel, session replay) vào site. làm theo thứ tự, mỗi bước xong thì check rồi mới qua bước sau.

## 0. chọn cách gắn

có 2 cách:

| | `posthog-docusaurus` (plugin) | `posthog-js` + client module (**khuyên dùng**) |
|---|---|---|
| setup | 1 lệnh install + vài dòng config | thêm 1 file `src/clientModules/posthog.js` |
| gắn user supabase (identify) | được, nhưng phải tự gọi `window.posthog` | gọi thẳng `posthog.identify()` |
| tắt ở localhost / lọc dữ liệu | hạn chế (option bị `JSON.stringify`, không truyền function được) | kiểm soát hết |
| token qua `.env` | phải tự nối | dùng chung kiểu `customFields` như supabase |

site có login + cv builder (vụ privacy ảnh), nên đi đường `posthog-js`. phần dưới viết theo cách này.

## 1. tạo project trên PostHog

1. đăng ký ở https://posthog.com (free tier: khoảng 1 triệu event / tháng, dư cho site cỡ này)
2. chọn region: **US** hoặc **EU** cloud. chọn rồi không đổi được, chọn cái nào cũng được, nhớ cái mình chọn vì host khác nhau:
   - US: `https://us.i.posthog.com`
   - EU: `https://eu.i.posthog.com`
3. tạo project tên `mathalgo`
4. vào **Project settings** -> copy **Project token** (dạng `phc_...`)
   - token này là public, bỏ vào browser bình thường (giống anon key của supabase). đừng đụng vào **personal api key**, cái đó là bí mật

## 2. env

thêm vào `.env` (đã nằm trong `.gitignore`):

```env
POSTHOG_KEY=phc_xxxxxxxxxxxxxxxxx
POSTHOG_HOST=https://us.i.posthog.com
```

trên **Vercel**: Project -> **Settings** -> **Environment Variables** -> thêm đúng 2 biến trên cho Production (và Preview nếu muốn test) -> **Redeploy**. env chỉ được đọc lúc build, không redeploy thì không ăn.

## 3. cài package

```bash
npm install posthog-js
```

## 4. `docusaurus.config.js`

thêm 2 chỗ.

đọc env, đặt cạnh `supabaseUrl` / `supabaseAnonKey`:

```js
const posthogKey = (process.env.POSTHOG_KEY || '').trim();
const posthogHost = normalizeSupabaseUrl(process.env.POSTHOG_HOST) || 'https://us.i.posthog.com';
```

(`normalizeSupabaseUrl` chỉ lấy origin https, xài lại cho host luôn được)

trong `config`:

```js
  customFields: {
    supabaseUrl,
    supabaseAnonKey,
    posthogKey,
    posthogHost,
  },

  clientModules: ['./src/clientModules/posthog.js'],
```

## 5. `src/clientModules/posthog.js` (file mới)

```js
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import posthog from 'posthog-js';

// analytics: off during ssr, on localhost, or without a key
const { posthogKey, posthogHost } = siteConfig.customFields || {};
const inBrowser = ExecutionEnvironment.canUseDOM;
const isLocal = inBrowser && ['localhost', '127.0.0.1'].includes(window.location.hostname);
const enabled = inBrowser && Boolean(posthogKey) && !isLocal;

if (enabled) {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: true,
    session_recording: {
      maskAllInputs: true,
    },
  });
}

// spa route change -> pageview
export function onRouteDidUpdate({ location, previousLocation }) {
  if (!enabled) return;
  if (
    previousLocation &&
    location.pathname === previousLocation.pathname &&
    location.search === previousLocation.search
  ) {
    return;
  }
  posthog.capture('$pageview');
}
```

vì sao viết vậy:
- docusaurus là SPA, chuyển trang không load lại page, nên phải tự bắn `$pageview` mỗi lần đổi route (`onRouteDidUpdate` cũng chạy ở lần load đầu)
- `person_profiles: 'identified_only'`: chỉ tạo profile cho người đã login, khách vãng lai vẫn được đếm nhưng không tốn profile
- `maskAllInputs`: session replay không thấy mấy thứ gõ vào ô input (password, bio, ...)
- localhost bị tắt để không làm bẩn số liệu lúc `npm start`

## 6. gắn user đã login (identify)

trong `src/components/Auth/useAuthSession.js`, chỗ nhận session mới (`onAuthStateChange`), thêm:

```js
import posthog from 'posthog-js';

// trong callback, sau setSession(...)
if (posthog.__loaded) {
  if (session?.user) posthog.identify(session.user.id);
  else if (event === 'SIGNED_OUT') posthog.reset();
}
```

- chỉ gửi **user id** của chính người đó (uuid), không gửi email
- `reset()` chỉ gọi lúc **SIGNED_OUT**, không gọi mỗi lần load trang (gọi bừa thì mỗi lần vào là 1 người mới)
- `event` là tham số đầu của callback: `onAuthStateChange((event, session) => ...)`, hiện code đang để là `_event`, đổi lại tên

muốn hiện username trên PostHog: `posthog.identify(session.user.id, { username })` sau khi `useMyProfile` có data.

## 7. privacy: cv builder (quan trọng)

cv builder đang hứa "nothing is stored or uploaded". autocapture + session replay **sẽ ghi lại text và ảnh trên trang** nếu không chặn.

trong `src/pages/cv-builder.js`, thêm class `ph-no-capture` vào div bọc ngoài cùng của builder (cả form + preview):

```jsx
<div className="ph-no-capture" ...>
```

- `ph-no-capture`: PostHog bỏ qua element đó và mọi thứ bên trong, cả autocapture lẫn replay
- pageview `/cv-builder` vẫn được đếm (chỉ có url), nên vẫn biết bao nhiêu người dùng
- làm tương tự cho form trong `src/pages/profile.js` nếu không muốn replay thấy bio

## 8. sự kiện riêng (custom events)

pageview + click đã có sẵn (autocapture). mấy cái đáng track thêm:

```js
import posthog from 'posthog-js';

posthog.capture('cv_pdf_downloaded', { language: cvLanguage });   // cv-builder.js, sau khi xuất pdf
posthog.capture('signed_up');                                     // AuthForm.js, sign up thành công
posthog.capture('profile_saved');                                 // profile.js, lưu thành công
```

- tên event: snake_case, thì quá khứ, giữ cố định (đổi tên = mất lịch sử)
- **không** bỏ nội dung người dùng gõ (tên, cv, bio) vào properties

## 9. test

1. push lên nhánh khác -> Vercel tạo **Preview deployment** (nhớ có env cho Preview)
2. mở link preview, bấm qua vài trang
3. PostHog -> **Activity** (hoặc **Live events**): thấy `$pageview`, `$autocapture` là ok
4. login thử -> event có `distinct_id` = user id
5. vào cv builder, gõ gì đó -> mở session replay coi: vùng cv phải bị che / trống

## 10. sau khi chạy

- **Web analytics**: tab có sẵn, coi pageview, nguồn truy cập, thiết bị
- **Session replay**: bật trong Project settings, nên để sampling (vd 50%) nếu traffic lớn
- **Funnels**: vd `$pageview /cv-builder` -> `cv_pdf_downloaded`
- **Retention**: người login có quay lại không

## 11. tuỳ chọn: reverse proxy (chống adblock)

adblock hay chặn `*.posthog.com`, mất khoảng 10-30% data. làm sau khi mọi thứ chạy ổn.

tạo `vercel.json` ở root (ví dụ US, đổi `us` -> `eu` nếu project EU, path `/mtk` đặt tên gì cũng được, đừng đặt kiểu `/analytics`, `/posthog`, `/tracking` vì adblock bắt mấy tên đó):

```json
{
  "rewrites": [
    { "source": "/mtk/static/:path(.*)", "destination": "https://us-assets.i.posthog.com/static/:path" },
    { "source": "/mtk/array/:path(.*)", "destination": "https://us-assets.i.posthog.com/array/:path" },
    { "source": "/mtk/:path(.*)", "destination": "https://us.i.posthog.com/:path" }
  ]
}
```

rồi trong `posthog.init`:

```js
api_host: '/mtk',
ui_host: 'https://us.posthog.com',
```

- thứ tự rule quan trọng: `static`, `array` phải nằm trước rule cuối
- region trong rewrite phải khớp region project, lệch là lỗi 401
- traffic đi qua Vercel tính vào bandwidth của m (replay tốn nhất). PostHog cũng có managed reverse proxy free cho cloud, xem docs nếu bandwidth tăng

## nguồn

- PostHog docs: Docusaurus (https://posthog.com/docs/libraries/docusaurus)
- PostHog docs: Vercel reverse proxy (https://posthog.com/docs/advanced/proxy/vercel)
- Docusaurus docs: client modules (https://docusaurus.io/docs/advanced/client#client-modules)
