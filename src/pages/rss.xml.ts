import type { APIRoute } from 'astro';
import { getPosts } from '@/lib/content';
import { site } from '@/site.config';

export const GET: APIRoute = async ({ site: siteUrl }) => {
  if (!siteUrl) return new Response('site not configured', { status: 500 });

  const posts = (await getPosts()).filter((p) => p.data.indexable).slice(0, 50);
  const url = (p: string) => new URL(p.replace(/^\//, ''), siteUrl).href;

  const items = posts
    .map((p) => {
      const { title, description, date, author, tags } = p.data;
      const link = url(`/blog/${p.id}/`);
      const body = description || title;
      return `    <item>
      <title><![CDATA[${title}]]></title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${date.toUTCString()}</pubDate>
      <dc:creator><![CDATA[${author || site.author}]]></dc:creator>
      ${tags.map((t) => `<category><![CDATA[${t}]]></category>`).join('\n      ')}
      <description><![CDATA[${body}]]></description>
      <content:encoded><![CDATA[${body}]]></content:encoded>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${site.name}</title>
    <link>${siteUrl.href}</link>
    <description><![CDATA[${site.description}]]></description>
    <language>${site.lang}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <generator>Astro</generator>
    <atom:link href="${url('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
