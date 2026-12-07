# Rules for AI

This file provides guidance to AI Agent when working with code in this repository.

## What this is

A **static Astro 5 blog** (the Wport blog), deployed as static files. Built with Astro content collections, a few React 19 islands for interactivity, Tailwind 4, and shadcn/ui primitives. There is **no backend, no auth, no database, and no SSR** — `output: "static"`.

## Commands

- `npm run dev` — start dev server on port 3000
- `npm run build` — static production build (outputs to `dist/`)
- `npm run preview` — preview the built site
- `npm run lint` — ESLint (flat config, eslint.config.js)
- `npm run lint:fix` — auto-fix lint issues
- `npm run format` — Prettier (includes prettier-plugin-astro)

Pre-commit hooks: husky + lint-staged runs `eslint --fix` on `*.{ts,tsx,astro}` and `prettier --write` on `*.{json,css,md}`.

## Architecture

### Rendering

- `astro.config.mjs`: `output: "static"`, `site: "https://wport.me"`, `base: "/blog"`. Integrations: `@astrojs/react`, `@astrojs/sitemap`; Tailwind via `@tailwindcss/vite`.
- All pages are prerendered to static HTML at build time. The site is served from the `/blog` base path.

### Content

- Blog posts live in `src/content/posts/` as Markdown. The collection schema (`title`, `description`, `publishDate`, `tags?`, `featured?`, `cover?`, `draft?`) is defined in `src/content.config.ts`. Posts with `draft: true` are excluded from the build.
- Pages: `src/pages/index.astro` (home), `src/pages/archive.astro` (all posts), `src/pages/posts/[slug].astro` (post page). The `src/pages/[lang]/` tree mirrors these for the four non-default locales. Both post routes are thin wrappers around `src/components/PostPage.astro`, which holds the actual post layout.

### i18n

- Five locales: `zh-TW` (default, no path prefix), `en-US` (`/en`), `id-ID` (`/id`), `vi-VN` (`/vi`), `th-TH` (`/th`). Config lives in `src/i18n/`.
- Translations are sibling files named `<base-slug>-<en|id|vi|th>.md`. A zh-TW post slug must therefore never end in `-en`, `-id`, `-vi`, or `-th`.
- Translation files translate `title`, `description`, and the body only. `publishDate`, `tags`, `featured`, `cover`, and `draft` must match the source exactly. Tags stay in Chinese and are translated at render time by `translateTag()`.
- Run `npm run check:i18n` to verify coverage, frontmatter consistency, canonical tags, image hotlinks, and the em-dash rule.
- The `i18n-translate` skill (`.claude/skills/i18n-translate/`) has the full conventions.

### Key conventions

- **Path alias**: `@/*` maps to `./src/*` (tsconfig paths).
- **Astro components** for static content/layout; **React components** only when interactivity is needed.
- **Tailwind class merging**: use the `cn()` helper from `@/lib/utils` (clsx + tailwind-merge) for conditional/merged class names. Do not concatenate class strings manually.
- **shadcn/ui**: components live in `src/components/ui/`, "new-york" style variant. Install new ones with `npx shadcn@latest add [name]`.
- **Design tokens**: `src/styles/global.css` is the source of truth for color/typography/spacing/radius. Prefer the token CSS variables over hardcoded values; keep reusable visual rules there.
- **Images**: never commit image files. Host them on Cloudinary (cloud name `dyebbsckc`, folder `wport-blog/`) and reference the URL — see README "Images". `scripts/upload_to_cloudinary.py` is the signed-upload helper for the Wport account.
- **Shared types** go in `src/types.ts`.

## Content Writing Rules

- **禁止使用「——」（破折號）**：撰寫或編輯任何部落格文章時，不得使用「——」這個標點符號。請改用句號、逗號或將句子拆開重寫。
- **開新文章前先查草稿**：要寫新主題前，先搜尋 `src/content/posts/` 裡 `draft: true` 的文章（看 title、description、tags 與內文關鍵字）。有同主題或高度重疊的，就接著改那篇，不另開新檔；不確定是否重疊時先問使用者。
- **發布前必須補齊四語系翻譯**：草稿階段（`draft: true`）不需要先翻譯，因為草稿還會改。但**把 `draft: true` 拿掉之前，必須先補齊 `-en` `-id` `-vi` `-th` 四個翻譯檔**，否則該文章在 `/en` `/id` `/vi` `/th` 底下不存在，語言切換器會把讀者退回該語系首頁。以 `npm run check:i18n` 為準：draft 缺翻譯只是警告，已發布文章缺翻譯是錯誤。
- **寫到法規、制度、期限的文章，文末一定要有「法源依據」段落**：列出法規全名、條號，並附全國法規資料庫（law.moj.gov.tw）連結，只列文中真的有引用到的規定。條號要上全國法規資料庫查證，查不到確定條號就只寫法規名稱，不確定的不要寫。翻譯檔同樣要有這一段。
- **tags 只能用 canonical 標籤**：清單定義在 `src/lib/tags.ts` 的 `CANONICAL_TAGS`。不在清單裡的標籤不會被翻譯（五個語系都顯示中文原文），也不會併進 archive 的標籤分群。對應關係參考同檔的 `LEGACY_TAG_REDIRECTS`。
- **`voice` 決定這篇用誰的語氣**：`eric` = 盧旭熙本人語氣，`neutral`（或省略）= 中性編輯語氣。
  部落格之後不只一個人寫，所以語氣要寫在 frontmatter 裡，不能靠交辦時口頭講。
  寫 `voice: "eric"` 的文章，動筆前先呼叫 `gen-eric-voice` skill，並照它的骨架走：
  `## 一句話總結` → `## 核心論點` → `## 我為什麼會寫這篇`（從具體場景或自己的失誤進場），
  收尾收在畫面或自嘲，不收在呼籲。語料與更多規則見該 skill；成品範例見
  `/Users/Eric/Documents/Github/Eric網站/src/content/posts/`。
  `voice` 是鏡像欄位，四個翻譯檔要跟原文一致。
- **文章內的站內連結要帶語系前綴**：翻譯檔請用 `/blog/<lang>/posts/<slug>/`，讓讀者留在同一語系。若目標文章沒有該語系翻譯，才退回 `/blog/posts/<slug>/`。

### Deployment

- Pushing to `master` auto-deploys. Cloudflare **Workers Builds** watches this repo and builds + deploys `wport-blog` (Workers static assets, company account WPORT職航站) in about 3 to 4 minutes. The config lives in the Cloudflare dashboard, **not in this repo**: `.github/workflows/` is empty, there is no deploy script, and `wrangler.toml` only has `name` and `[assets]`. Do not conclude from the repo alone that deployment is manual, and do not add a GitHub Actions workflow for it. A 404 right after pushing means the build is still running. See README "Deployment" for manual deploy and the account-switching caveat.

### Environment

- Node.js v22.14.0 (see `.nvmrc`).
- No environment variables or secrets are required to build or run the blog.
