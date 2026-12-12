import { defineConfig } from 'astro/config';

// 站点地址：部署前改成你的 GitHub Pages 地址，例如
// 用户站点  -> https://<用户名>.github.io
// 项目站点  -> https://<用户名>.github.io/<仓库名>/
export default defineConfig({
  site: 'https://jin-cha-droid.github.io',
  base: '/jin-cha-droid.github.io',
  trailingSlash: 'ignore',
  build: {
    inlineStylesheets: 'auto',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: false,
    },
  },
  image: {
    // Cloudflare / GitHub Pages 静态托管下先用 no-op；
    // 若部署到 Vercel/Netlify，可换成 sharp() 获得图片优化
    service: {
      entrypoint: 'astro/services/image-service/noop',
    },
  },
});
