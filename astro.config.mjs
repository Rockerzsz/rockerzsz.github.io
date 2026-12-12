import { defineConfig } from 'astro/config';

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
    service: {
      entrypoint: 'astro/services/image-service/noop',
    },
  },
});
