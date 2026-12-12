---
title: "你好，世界：这个博客是怎么搭建的"
description: "一个不需要服务器、不用付托管费的博客：Markdown 写作、GitHub Actions 构建、GitHub Pages 发布，后台还能在浏览器里可视化编辑。"
date: 2026-01-15
category: 项目复盘
tags: [astro, github-pages, 博客]
author: 北屿
cover: ""
pinned: true
draft: false
indexable: true
---

## 先说结论

这套方案的核心思路只有一句：**把「网站」当成一次构建产物，而不是一台需要一直开着的机器。**

文章是仓库里的 Markdown 文件，`git push` 触发 GitHub Actions 跑一次 `astro build`，
产出的纯静态文件交给 GitHub Pages 托管。没有数据库、没有服务器进程、没有月度账单。

## 为什么不用传统 CMS

WordPress 那类方案的代价是：你得一直养着一台机器（PHP + MySQL），
要管升级、备份、安全和流量突增。对个人博客来说，这些成本远超收益。

静态方案把风险全部前移到「构建时」——构建能过，线上就不会挂。

## 三件套分工

| 角色 | 用到什么 | 負責的事 |
| --- | --- | --- |
| 内容 | `src/content/blog/*.md` | 文章本体，带 frontmatter 元数据 |
| 构建 | Astro + GitHub Actions | 生成 HTML/CSS，构建期就完成分页、标签、RSS、搜索索引 |
| 发布 | GitHub Pages | 纯 CDN 托管，自动 HTTPS |

后台是可选的：想用图形界面就在 `/admin` 登录 Decap CMS，它做的事情也只是
「把你的编辑结果变成一个 commit」，和手写 Markdown 推上去完全等价。

## 写第一篇文章

```bash
npm run new -- "我的第一篇文章"
```

会在 `src/content/blog/` 下生成带好 frontmatter 的草稿文件（`draft: true`），
写完后把它改成 `false`，push 就上线了。

> 草稿在开发预览里能看到，构建时会被自动排除。这个设计让「写」和「发」彻底分开。

## 接下来

- 改 `src/site.config.ts`：站名、简介、导航、社交链接都在这里
- 去 giscus.app 生成评论配置，填进同一个文件就能开评论
- 想用自己的域名，在仓库 Settings → Pages 里加 CNAME，DNS 指到 GitHub 的 IP

后面几篇会把这几步拆开细讲。
