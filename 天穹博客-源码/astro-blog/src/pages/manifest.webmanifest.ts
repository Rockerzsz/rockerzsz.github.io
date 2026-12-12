import type { APIRoute } from 'astro';
import { site } from '@/site.config';

/** PWA manifest，让手机可以「添加到主屏幕」 */
export const GET: APIRoute = ({ site: siteUrl }) => ({
  body: JSON.stringify({
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: siteUrl?.href ?? '/',
    scope: siteUrl?.href ?? '/',
    display: 'standalone',
    background_color: '#fbfbf9',
    theme_color: '#2f6f4f',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  }),
  headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
});
