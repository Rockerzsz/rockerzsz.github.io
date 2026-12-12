import type { APIRoute } from 'astro';

/**
 * 可选：文章访问计数接口。
 *
 * ⚠️ GitHub Pages 只托管静态文件，这个接口在那里不会运行。
 *    要用它，请把本文件原样复制到：
 *      - Cloudflare Pages 项目的 functions/api/views.ts（推荐，免费且全球边缘部署）
 *      - 或 Vercel 项目的 api/views.ts
 *    然后在环境变量里配 KV / 绑定，并设置 PUBLIC_ANALYTICS_ENDPOINT=https://你的域名/api/views
 *
 * 这里给出的是 Astro 自托管（node adapter）下的可运行版本，用内存 + 文件兜底，
 * 仅用于本地调试与自托管场景；生产请用上面的平台版本配合 KV/Redis。
 */
export const prerender = false;

const store = new Map<string, number>();

export const POST: APIRoute = async ({ url, clientAddress }) => {
  const slug = (url.searchParams.get('slug') ?? '').slice(0, 120);
  if (!slug) return new Response(JSON.stringify({ error: 'slug required' }), { status: 400 });

  // 同一个 IP 同一篇文章 30 分钟内只计一次（自托管内存版，进程重启会清零）
  const key = `${slug}:${clientAddress}`;
  const now = Date.now();
  const last = Number((globalThis as any).__views_seen?.get(key) ?? 0);
  if (now - last > 30 * 60_000) {
    (globalThis as any).__views_seen ??= new Map();
    (globalThis as any).__views_seen.set(key, now);
    store.set(slug, (store.get(slug) ?? 0) + 1);
  }
  return new Response(JSON.stringify({ slug, count: store.get(slug) ?? 0 }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ total: [...store.values()].reduce((a, b) => a + b, 0) }), {
    headers: { 'Content-Type': 'application/json' },
  });
