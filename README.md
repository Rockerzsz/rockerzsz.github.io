# Astro 博客 · 无服务器 · 零本地安装

一个前台 + 后台俱全的博客。**不需要买服务器，不需要在你电脑上安装任何东西。**
文章是仓库里的 Markdown 文件，`git push` 后 GitHub Actions 自动构建，GitHub Pages 自动发布。

---

## 它长什么样

| 页面 | 路径 | 说明 |
|---|---|---|
| 首页 | `/` | Hero + 最新文章 + 标签云 + 随手记侧栏 |
| 文章列表 | `/blog` | 分页，每页 10 篇 |
| 文章详情 | `/blog/xxx/` | 目录锚点、阅读进度条、相关阅读、上下篇、评论 |
| 随笔 | `/notes` | 短内容，不进 RSS |
| 标签 | `/tags`、`/tags/xxx` | 5 档字号标签云 + 聚合页 |
| 分类 | `/categories/xxx` | 分类聚合页 |
| 归档 | `/archive` | 按年份倒序全量列表 |
| 关于 | `/about` | 简介 + 站点统计条形图 |
| 搜索 | `Ctrl`/`⌘` + `K` | Pagefind 纯静态全文检索 |
| **后台** | `/admin` | **Decap CMS 可视化写文章、传图、走 PR 审稿流** |
| RSS / Sitemap | `/rss.xml`、`/sitemap.xml` | 自动增量更新 |

技术栈：**Astro 7** + **GitHub Pages** + **Decap CMS** + **giscus 评论** + **Pagefind 搜索**。
构建期就完成分页、标签、RSS、搜索索引，线上没有任何数据库和后端进程。

---

## 部署：两条路，都不用装环境

### 🅰 路线 A：全程网页操作（真正零安装，推荐先走这条）

**1. 建仓库**
打开 https://github.com/new ，仓库名随便（比如 `my-blog`），选 **Public**，
**不要**勾选 Add README，点 Create repository。

**2. 上传代码**
在这个新仓库页面点 `Add file` → `Upload files`，
把本项目的**所有文件和文件夹**（含 `.github`、`src`、`public`、`functions`、`scripts`，
以及 `.gitignore`、`.nvmrc`、`astro.config.mjs`、`package.json`、`postcss.config.cjs`、`tsconfig.json`、`README.md`）
一次性拖进去，底下点 **Commit changes**。

> ⚠️ `.github` 和 `.gitignore` 是隐藏文件夹，macOS 按 `⌘+⇧+.`、Windows 在资源管理器勾「隐藏的项目」才能看到。
> 这两个**必须上传**，前者是自动部署脚本，后者防止把 `node_modules` 传上去。

**3. 打开 Pages**
仓库顶部 **Settings** → 左侧 **Pages** →
Build and deployment 的 Source 选 **GitHub Actions**。
（不要选 "Deploy from a branch"，我们用自己的 workflow。）

**4. 改 3 个占位符**
在仓库里直接在线编辑下面 3 个文件（点文件名 → 右上角铅笔图标 → 改完 Commit）：

| 文件 | 改什么 |
|---|---|
| `astro.config.mjs` | `site: 'https://yourname.github.io'` → 换成你的地址 |
| `src/site.config.ts` | 站名、简介、作者、`social.github`；`giscus.repo` 见第 6 步 |
| `src/pages/admin/config.yml.ts` | `REPO = 'yourname/your-blog'` → 换成 `你的用户名/你的仓库名` |

你的站点地址规则：
- 仓库名叫 `用户名.github.io` → `https://用户名.github.io`
- 仓库叫别的（如 `my-blog`）→ `https://用户名.github.io/my-blog`
  同时要把 `astro.config.mjs` 的 `base: '/'` 改成 `base: '/my-blog/'`（前后斜杠都要）

**5. 等 3 分钟**
点仓库顶部 **Actions** 标签，能看到 `Build & Deploy` 在跑。
绿勾之后，打开第 4 步填的地址，博客就上线了。

**6.（可选）开评论**
仓库 Settings → General → Features → 勾上 **Discussions**；
然后去 https://github.com/apps/giscus 给这个仓库装 App；
再到 https://giscus.app/zh-CN 填仓库名，它会给你 `repo-id` 和 `category-id`，
把这四个值填进 `src/site.config.ts` 的 `giscus` 块，评论就出来了。

**7.（可选）开后台**
打开 `你的域名/admin` → 点「进入 Decap CMS」→ Authorize with GitHub。
默认走公共 OAuth 代理（`decap-cms-oauth.netlify.app`），能直接登进去用。
介意授权流程经过第三方的话，见下方「自建 OAuth 代理」。

---

### 🅱 路线 B：用 Cloudflare 一键部署（想国内访问快点就走这条）

零安装，且构建在云端跑，比 GitHub Actions 快，还自带全球 CDN。

1. 先按路线 A 的 1、2、4 步把代码传上 GitHub
2. 注册 https://dash.cloudflare.com → 左侧 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. 授权 GitHub，选中你的博客仓库 → **Begin setup**
4. 构建设置按下面填（**这一步最容易错**）：

| 项 | 填 |
|---|---|
| Framework preset | **Astro** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | 留空 |
| Environment variables | `NODE_VERSION` = `24` |

5. **必须做**：Cloudflare 项目的 Settings → Build 里找到 **Build image version**，
   选 **最新一代**（Legacy 镜像的 Node 版本太老，Astro 7 会直接构建失败）
6. 点 **Save and Deploy**，一两分钟后拿到 `xxx.pages.dev`
7. 想用 GitHub 风格的 Actions 部署脚本就留着 `.github/workflows/deploy.yml`；
   走 Cloudflare 的话可以把它删掉，避免两边同时部署

两条路可以**同时保留**：同一份 `dist` 推到哪都能跑，主站挂了改个 DNS 就行。

---

## 三套皮肤，改一行就换

打开 `src/layouts/Base.astro`，找到主题开关那几行：

```ts
import '@/styles/global.css';          // 基础样式，必须保留
// import '@/styles/theme-magazine.css'; // 方案 B
// import '@/styles/theme-minimal.css';  // 方案 C
```

| 方案 | 风格 | 特征 |
|---|---|---|
| **A（默认）** | 技术博客风 | 墨绿点缀、代码块高亮、侧栏目录、卡片柔和阴影 |
| **B** | 杂志卡片风 | 暖橘红、文章列表变响应式卡片栅格、**首字下沉**、更大圆角 |
| **C** | 极简日记风 | 纯文字无卡片、正文更窄行距更松、`§` 分段符、链接不带色 |

三套都做了深浅色适配，跟随系统，右上角月亮/太阳按钮可手动覆盖（选择会记住）。
主题文件只做 CSS 变量和样式覆盖，**不改任何组件**，所以换肤不会弄坏功能，随时可切回。

---

## 日常写文章的三种方式

**① 后台可视化（推荐）**
`/admin` → New Blog → 填标题/摘要/标签/封面 → 写正文 → Save。
开了 editorial_workflow，保存会建分支和 PR，合并后自动上线，等于自带审稿。

**② 网页直接建文件**
仓库里 `src/content/blog/` → Add file → Create new file，
文件名 `2026-12-25-my-post.md`，内容照抄下面模板。

**③ 命令行（你装了环境时）**
```bash
npm run new -- "文章标题" --tags astro,博客 --category 技术笔记
```

文章 frontmatter 模板：

```yaml
---
title: "文章标题"
description: "60-120 字的摘要，用于卡片、SEO 和 RSS"
date: 2026-12-25
category: 技术笔记          # 技术笔记 / 读书 / 随想 / 项目复盘 / 未分类
tags: [astro, 博客]
author: ""
cover: ""                  # 可选封面图，留空则纯文字排版
pinned: false              # 置顶
draft: true                # ← 写完改成 false 才会发布
indexable: true
---

## 正文从这里写
```

> `draft: true` 的文章在本地预览能看到，构建时自动跳过。**写和发是分开的。**

---

## 评论、统计、域名

**评论（giscus）**
评论存进仓库的 Discussions，无数据库、无广告、免费。
注意文章路由是 `/blog/<id>/`，giscus 的 mapping 保持默认的 `pathname` 即可，
每篇文章自动对应一个独立讨论串。

**访问统计（可选，要配免费 KV）**
1. Cloudflare 项目 → Settings → Bindings → 新建 KV 命名空间，绑定名填 `VIEWS`
2. 把 `functions/api/views.ts` 复制到项目根目录的 `functions/api/views.ts`（已在仓库里备好）
3. GitHub 仓库 → Settings → Secrets and variables → Actions → Variables → 新建
   `PUBLIC_ANALYTICS_ENDPOINT` = `https://你的域名/api/views`
4. 重新部署。同一 IP 同篇文章 30 分钟内只计一次

不配也完全不影响——统计组件会在请求失败时自动隐藏，不留报错。

**自定义域名**
GitHub Pages：仓库 Settings → Pages → Custom domain 填域名，
DNS 加 CNAME 记录指向 `用户名.github.io`；或加 4 条 A 记录：
`185.199.108.153` / `109.153` / `110.153` / `111.153`。
Cloudflare Pages：项目 → Custom domains → 加域名，按提示改 NS 或加 CNAME。
两边都会自动签发并续期 HTTPS 证书。

---

## 自建 OAuth 代理（后台登录更私密）

公共代理能用，但授权会经过第三方。自己搭也就 3 分钟，仍在免费额度内：

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL：`https://你的域名`
   - Authorization callback URL：`https://你的代理域名/callback`
2. 记下 Client ID 和 Client Secret
3. 在 Vercel 点 New Project → Import 这个模板仓库：
   `decaporg/decap-cms-oauth-server`
4. 环境变量填 `GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`、origin 白名单，部署
5. 把 `src/pages/admin/config.yml.ts` 里的
   `base_url` 换成 `https://你的代理域名`，`auth_endpoint` 保持 `/auth`
   `identity` 下加一行 `client_id: 你的ClientID`

---

## 免费额度（够个人博客用很久）

| 平台 | 免费给什么 | 注意 |
|---|---|---|
| **GitHub Pages** | 站点 ≤1 GB、构建 10 分钟超时、约百 GB/月流量 | 免费账户**仓库必须公开**；不允许拿来做电商/SaaS |
| **Cloudflare Pages** | 每月 500 次构建、单文件 25 MiB、每站 2 万文件 | 私有仓库也能用；国内访问通常更快 |
| **Vercel Hobby** | 100 GB/月流量、100 万次请求 | 团队功能要付费 |
| **giscus** | 无限，评论存在你自己仓库 | 依赖 GitHub 可用性 |
| **Decap CMS** | 完全免费开源（MIT） | Turbo 是可选付费加速，不用它也能跑 |

什么时候该升级：仓库必须私有 → 换 Cloudflare；文章上千篇且构建变慢 →开 Turbo 或换增量构建；流量真到百 GB 级 → 恭喜，那时付点托管费也值了。

---

## 目录结构

```
astro-blog/
├─ .github/workflows/
│  ├─ deploy.yml          # 推送 main → 构建 → 发布 GitHub Pages
│  └─ link-check.yml      # 每周 + 改内容时检查站内死链
├─ functions/api/views.ts # Cloudflare 访问计数（可选，用才配）
├─ public/
│  ├─ favicon.svg
│  └─ uploads/            # 后台传的图落在这里
├─ scripts/new-post.js    # npm run new -- "标题"
├─ src/
│  ├─ content/
│  │  ├─ blog/            # 文章（3 篇示例）
│  │  └─ notes/           # 随笔（2 篇示例）
│  ├─ components/         # Header / Footer / Search / Comments / TOC / PostCard …
│  ├─ layouts/Base.astro  # ★ 主题开关在这里
│  ├─ pages/
│  │  ├─ admin/           # ★ 后台：引导页 + CMS 应用 + config.yml
│  │  ├─ blog/            # 列表分页 + 文章详情
│  │  ├─ notes/ tags/ categories/
│  │  ├─ api/views.ts     # 自托管版计数接口
│  │  ├─ rss.xml.ts  sitemap.xml.ts  robots.txt.ts  og.ts  404.astro
│  ├─ styles/
│  │  ├─ global.css       # 基础 + 设计令牌（必需）
│  │  ├─ theme-magazine.css  # 方案 B
│  │  └─ theme-minimal.css   # 方案 C
│  ├─ lib/content.ts      # 取数、分组、相关、阅读时长
│  ├─ site.config.ts      # ★ 站名/导航/社交/giscus 全在这
│  └─ content.config.ts   # 文章字段校验 schema
├─ astro.config.mjs       # ★ site / base 必改
└─ package.json
```

标记为 ★ 的是你一定会动到的文件。

---

## 常见问题

**Q：Actions 构建失败，报 `ERR_MODULE_NOT_FOUND` 之类**
九成是依赖没装干净。走路线 A 的话不用管，云端每次都是全新安装；
本地遇到就 `rm -rf node_modules package-lock.json && npm i`。

**Q：首页正常，但 CSS 全丢 / 点链接 404**
`astro.config.mjs` 的 `base` 和仓库名对不上。项目站点必须是 `base: '/仓库名/'`，前后斜杠都不能少。

**Q：`/_pagefind/pagefind.js` 404**
搜索索引是 `postbuild` 生成的，只在构建后存在。开发模式下搜索框会提示你去 `npm run build`，属正常降级，不是 bug。

**Q：后台白屏或报 404**
先看 `admin/config.yml.ts` 的 `REPO` 改了没；再看浏览器控制台是不是 unpkg.com 被墙，换成国内可访问的 CDN 或把 `decap-cms.js` 下载到 `public/` 改成本地引用。

**Q：改了 `site.config.ts` 但线上没变**
Actions 还在跑，或浏览器缓存。`Ctrl+F5` 强刷；config.yml 设了 `no-cache`，后台配置是即时生效的。

**Q：想换域名 / 换平台**
`dist` 是纯静态产物，GitHub Pages、Cloudflare、Vercel、Netlify、任意对象存储都能直接托管，不用改一行代码。

---

## 许可

代码 MIT。示例文章内容仅为占位，换成你自己的。
