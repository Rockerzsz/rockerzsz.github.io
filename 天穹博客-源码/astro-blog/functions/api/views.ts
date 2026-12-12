// Cloudflare Pages Functions 版本的访问计数（可选能力）。
// 放到 Cloudflare Pages 项目的 functions/api/views.ts，并在 Pages 里绑定一个 KV 命名空间 VIEWS。
// 然后在 GitHub 仓库 Settings → Secrets and variables → Actions 加变量：
//   PUBLIC_ANALYTICS_ENDPOINT = https://你的域名/api/views
//
// 不配置也完全不影响博客其它功能：前端组件会在请求失败时自动隐藏。

interface Env {
  VIEWS: KVNamespace;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const slug = (url.searchParams.get('slug') ?? '').slice(0, 120);
  if (!slug) return json({ error: 'slug required' }, 400);
  if (!env.VIEWS) return json({ error: 'KV not bound' }, 503);

  const key = `post:${slug}`;
  const current = Number((await env.VIEWS.get(key)) ?? 0);
  const next = current + 1;
  await env.VIEWS.put(key, String(next));
  return json({ slug, count: next });
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.VIEWS) return json({ total: 0 });
  // 注意：KV list 在超大规模下才成为问题，个人博客完全够用
  const list = await env.VIEWS.list({ prefix: 'post:' });
  let total = 0;
  for (const k of list.keys) total += Number((await env.VIEWS.get(k.name)) ?? 0);
  return json({ total });
};
