import type { APIRoute } from 'astro';

/**
 * Decap CMS 配置，以静态文件形式产出在 /admin/config.yml。
 *
 *    改完 push 即生效，无需重新生成代码。
 */
// ⚠️ 部署前必改：换成你自己的「GitHub用户名/仓库名」
const REPO = 'yourname/your-blog';
const BRANCH = 'main';

// 站点正式地址。用户站点形如 https://<用户名>.github.io
// 项目站点形如 https://<用户名>.github.io/<仓库名>
// 留空则运行时自动取当前访问域名（本地开发时建议保持自动）
const SITE_URL = '';

const yaml = `# ===== Decap CMS 配置（由 src/pages/admin/config.yml.ts 生成）=====
backend:
  name: github
  repo: ${REPO}
  branch: ${BRANCH}
  # 公共 OAuth 代理：零配置、免费。介意第三方经手授权流程的话，
  # 自建 https://github.com/decaporg/decap-cms-oauth-server 到 Vercel，然后改掉下面两行。
  base_url: https://decap-cms-oauth.netlify.app
  auth_endpoint: /auth
  squash_merges: true

# GitHub Pages 没有服务端 rewrite，必须用 history 模式
site_url: ${SITE_URL}
display_url: ${SITE_URL}
locale: zh_CN

# 媒体文件直接提交进仓库
media_folder: "public/uploads"
public_folder: "/uploads"
publish_mode: editorial_workflow   # 草稿 -> 评审 -> 发布，走 PR

collections:
  - name: blog
    label: 文章
    label_singular: 文章
    folder: src/content/blog
    create: true
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    extension: md
    format: frontmatter
    preview_path: "blog/{{slug}}/"
    editor:
      preview: true
    fields:
      - { label: 标题, name: title, widget: string, required: true }
      - { label: 摘要, name: description, widget: text, required: false, hint: "用于列表卡片、SEO 与 RSS，建议 60-120 字" }
      - { label: 发布日期, name: date, widget: datetime, format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false, required: true }
      - { label: 更新时间, name: updated, widget: datetime, format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false, required: false }
      - { label: 分类, name: category, widget: select, options: [技术笔记, 读书, 随想, 项目复盘, 未分类], default: 技术笔记 }
      - { label: 标签, name: tags, widget: list, required: false, hint: "回车添加，建议 2-5 个" }
      - { label: 作者, name: author, widget: string, default: "" }
      - { label: 封面图, name: cover, widget: image, required: false, hint: "可选。留空则纯文字排版" }
      - { label: 置顶, name: pinned, widget: boolean, default: false }
      - { label: 草稿, name: draft, widget: boolean, default: true, hint: "勾上则不出现在正式站点" }
      - { label: 收录进 RSS/搜索, name: indexable, widget: boolean, default: true }
      - { label: 正文, name: body, widget: markdown, required: true }

  - name: notes
    label: 随笔
    label_singular: 随笔
    folder: src/content/notes
    create: true
    slug: "{{year}}{{month}}{{day}}-{{slug}}"
    extension: md
    format: frontmatter
    fields:
      - { label: 标题, name: title, widget: string, required: true }
      - { label: 日期, name: date, widget: datetime, format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false }
      - { label: 标签, name: tags, widget: list, required: false }
      - { label: 草稿, name: draft, widget: boolean, default: false }
      - { label: 正文, name: body, widget: markdown }

  - name: settings
    label: 站点设置
    files:
      - label: 站点信息
        name: site
        file: src/content/settings/site.yml
        fields:
          - { label: 站点名, name: name, widget: string }
          - { label: 简介, name: description, widget: text }
          - { label: 作者, name: author, widget: string }
`;

export const GET: APIRoute = ({ site: siteUrl, url }) => {
  // SITE_URL 未填时自动推导：优先 astro.config 的 site，否则用当前请求 origin
  const fallback = siteUrl?.origin ?? url.origin;
  const body = yaml.replaceAll('${SITE_URL}', SITE_URL || fallback);
  return new Response(body, {
    headers: {
      'Content-Type': 'application/x-yaml; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
