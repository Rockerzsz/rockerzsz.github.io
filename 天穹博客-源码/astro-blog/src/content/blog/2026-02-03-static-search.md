---
title: "零成本站内搜索：Pagefind 是怎么做到不碰服务器的"
description: "搜索通常意味着要跑一个后端服务。Pagefind 换了个思路：在构建期把索引切好，运行时浏览器自己去取对应的小块。"
date: 2026-02-03
category: 技术笔记
tags: [astro, 搜索, 性能优化]
author: 北屿
cover: ""
pinned: false
draft: false
indexable: true
---

## 搜索的难题

全文搜索听起来必须有服务：要分词、要建倒排索引、要响应速度。
但对一个几百篇文章的博客来说，养一个 Elasticsearch 显然是杀鸡用牛刀。

## 构建期索引

Pagefind 的做法是在 `astro build` 之后扫一遍 `dist/` 里的 HTML，
把内容切成碎片（fragment），为每个碎片建索引，再按前缀把索引拆成很多个小文件。

运行时浏览器只下载「你输入的词前缀对应的那一小块索引」，
所以在没有后端的情况下也能做到增量加载。

```json
{
  "url": "/blog/hello-world/",
  "meta": { "title": "你好，世界" },
  "excerpt": "把「网站」当成一次构建产物…"
}
```

索引和站点一起躺在 CDN 上，命中率高、没有冷启动。

## 接入只用了三处

1. `package.json` 里加 `postbuild: pagefind --site dist`
2. 搜索弹窗里动态 `import('/_pagefind/pagefind.js')`
3. 给 `Ctrl/Cmd + K` 绑个快捷键

关键是**动态 import**：索引在开发模式下根本不存在，
静态引入会让整个 dev 环境直接报错。动态引入后可以优雅降级成一句提示。

## 代价

- 索引体积大约是原文的 15%~30%，几百篇文章也就几 MB
- 中文分词不如专业引擎精细，但对博客够用
- 每次构建都要重跑，站点上万页时会明显拖慢构建

对一个人在写的小站，这些代价完全可以接受。
