# MathAlgo tech stack

snapshot of what's running on mathalgo.com right now (from `package.json`, `docusaurus.config.js`, `src/`, `supabase/`). update it as things change.

## frontend

| what | version | used for |
|---|---|---|
| Docusaurus (core + preset-classic) | 3.10.2 | static site generator, docs, routing, theme |
| React / React DOM | ^19.0.0 | ui |
| MDX (`@mdx-js/react`) | ^3.0.0 | `.md` / `.mdx` pages with components |
| CSS Modules + Infima | (comes with docusaurus) | styling, `src/css/custom.css` for globals |
| prism-react-renderer | ^2.4.1 | code highlighting (github / dracula themes) |
| KaTeX | ^0.16.47 | latex in articles (`trust: false`) |
| html2pdf.js | ^0.14.0 | cv builder pdf export, client-side only |
| clsx | ^2.0.0 | class names |

## backend

| what | used for |
|---|---|
| Supabase Postgres | profiles, articles, competitions, projects, project_members, oke |
| Supabase Auth | e-mail + password, pkce flow, password reset |
| PostgREST (via `@supabase/supabase-js` ^2.117.3) | api from the browser, anon key only |
| RLS + column grants | every table, user ids never reach the browser |
| security definer rpcs | `get_projects`, `get_public_profile`, `get_article_authors`, `record_article_view` / `record_competition_view` (+1 per open, anyone), `get_competition_authors` |
| check constraints | lengths, username / url / image path formats |

sql files: `supabase/schema.sql` -> `articles.sql` -> `profiles_projects.sql` -> `article_authors.sql` -> `competitions.sql`

## hosting / build

| what | notes |
|---|---|
| Vercel | static build (`npm run build` -> `/build`), custom domain mathalgo.com |
| Node | >= 20 (`engines` in package.json) |
| env | `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_ANON_KEY` -> `customFields` at build time |
| build guard | config refuses to build with a `service_role` / `sb_secret_` key |

## site structure

| section | source | how it works |
|---|---|---|
| Góc Học Tập | `professional-documents/` | docs plugin (`professional`), folder cards via `DocFolders`; postgresql / data-analysis hidden via `exclude` in the config; lesson progress: `src/lib/lessonProgress.js` + `supabase/lesson_progress.sql` |
| Competitions | `src/pages/competitions/` | list + `read?id=`, categories hackathon / competitive programming / others, sorted by deadline, view count rpc |
| Setup | `professional-documents/developer-toolkit/` | moved into Hành Trang Developer (setup-windows / setup-macos); old `/setup/...` urls redirect via `vercel.json` |
| People | `src/pages/people/` | directory `/people` (founding team + contributor teams) + personal page `/people/member?id=` <- tables `people_teams`, `people`, `people_sections` (`supabase/people.sql`), photos in bucket `people` |
| Projects | `src/pages/projects.mdx` | `ProjectGrid` <- `get_projects` |
| Articles | `src/pages/articles/` | list + `read?id=`, katex, view count rpc, 3 newest on the home hero |
| Profiles | `src/theme/NotFound` | `mathalgo.com/<username>` <- `get_public_profile` |
| Auth | `src/components/Auth` | navbar item `custom-authButton`, modal + `/login`, `/reset-password` |

## swizzled / custom theme

- `src/theme/NotFound` (profile route)
- `src/theme/NavbarItem/ComponentTypes.js` (auth button)
- `src/theme/DocCard`, `src/theme/DocCardList` (minimal cards, one per row)

## installed but not used (cleanup / optimize candidates)

- `react-to-print`: not imported anywhere, pdf goes through html2pdf.js -> `npm uninstall react-to-print`
- `@docusaurus/faster`: installed, but `future.experimental_faster` isn't on in the config. turning it on = rspack + swc, much faster builds

## ideas to add later

- analytics: PostHog (see `POSTHOG_GUIDE.md`)
- lint / format: ESLint + Prettier, GitHub Actions ci
- db: Supabase CLI migrations instead of running sql by hand
- tests: Vitest (lib/), pgTAP (rls)
- images: next-gen formats (webp / avif) for `static/img`
