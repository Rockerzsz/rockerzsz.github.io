import type { APIRoute } from 'astro';

/** /sitemap-index.xml 直接指向 /sitemap.xml，避免 404 也避免重复内容 */
export const GET: APIRoute = ({ site: siteUrl }) => {
  const href = siteUrl ? new URL('sitemap.xml', siteUrl).href : '/sitemap.xml';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${href}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
