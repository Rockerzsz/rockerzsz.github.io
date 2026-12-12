import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site: siteUrl }) => {
  const base = siteUrl?.href ?? '/';
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${new URL('sitemap.xml', base).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
