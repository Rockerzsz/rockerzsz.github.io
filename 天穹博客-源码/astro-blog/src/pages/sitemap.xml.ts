import type { APIRoute } from 'astro';
import { getPosts, getNotes, groupByTag, groupByCategory } from '@/lib/content';
import { site } from '@/site.config';

/**
 * 手写 sitemap：只收录真正有内容的 URL，标签/分类页也带上，
 * 比 @astrojs/sitemap 更可控，且不增加构建依赖。
 */
export const GET: APIRoute = async ({ site: siteUrl }) => {
  if (!siteUrl) return new Response('site not configured', { status: 500 });

  const [posts, notes] = await Promise.all([getPosts(), getNotes()]);
  const tags = groupByTag(posts);
  const categories = groupByCategory(posts);
  const staticPaths = ['', '/blog', '/notes', '/tags', '/archive', '/about'];

  const entries: { loc: string; lastmod?: string; priority: string }[] = [
    ...staticPaths.map((p) => ({ loc: new URL(p || './', siteUrl).href, priority: p === '' ? '1.0' : '0.7' })),
    ...posts
      .filter((p) => p.data.indexable)
      .map((p) => ({
        loc: new URL(`blog/${p.id}/`, siteUrl).href,
        lastmod: (p.data.updated ?? p.data.date).toISOString(),
        priority: p.data.pinned ? '0.9' : '0.8',
      })),
    ...notes.map((n) => ({ loc: new URL(`notes/${n.id}/`, siteUrl).href, lastmod: n.data.date.toISOString(), priority: '0.5' })),
    ...tags.map(([t]) => ({ loc: new URL(`tags/${encodeURIComponent(t)}/`, siteUrl).href, priority: '0.4' })),
    ...categories.map(([c]) => ({ loc: new URL(`categories/${encodeURIComponent(c)}/`, siteUrl).href, priority: '0.4' })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ''}
    <priority>${e.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};

/** 兼容部分工具期待 sitemap-index 的路径 */
export const prerender = true;
