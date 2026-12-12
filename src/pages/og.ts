import type { APIRoute } from 'astro';
import { site } from '@/site.config';

/**
 * 动态 Og:image。用 SVG 画一张 1200x630 的分享卡片，不需要任何外部依赖或字体文件。
 * 用法：/og?t=文章标题   （不传参则用站点名）
 * 注意：X/Twitter 不支持 SVG 卡片，微信/QQ 的抓取也不稳定。
 * 若发现分享卡片不显示，
 *       可在这里改成返回 PNG，或换用 satori/resvg 生成。
 */
export const GET: APIRoute = ({ url }) => {
  const raw = (url.searchParams.get('t') || site.name).slice(0, 60);
  const safe = raw.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

  // 按字符宽度粗略折行：中文算 2 单位，其余算 1 单位
  const lines: string[] = [];
  let cur = '';
  let width = 0;
  for (const ch of safe) {
    const w = /[\u4e00-\u9fa5\u3040-\u30ff\uff00-\uffef]/.test(ch) ? 2 : 1;
    if (width + w > 34) {
      lines.push(cur);
      cur = ch;
      width = w;
    } else {
      cur += ch;
      width += w;
    }
  }
  if (cur) lines.push(cur);
  const text = lines
    .slice(0, 3)
    .map((l, i) => `<tspan x="80" dy="${i === 0 ? 0 : 78}">${l}</tspan>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16181c"/><stop offset="1" stop-color="#1e2b25"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1030" cy="120" r="260" fill="#2f6f4f" opacity="0.22"/>
  <circle cx="180" cy="560" r="200" fill="#b4531a" opacity="0.16"/>
  <rect x="80" y="86" width="52" height="8" rx="4" fill="#6fbf95"/>
  <text x="80" y="150" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="30" fill="#8c959f">${site.name}</text>
  <text x="80" y="300" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="58" font-weight="700" fill="#e6e6e4">${text}</text>
  <text x="80" y="560" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="26" fill="#6e7681">${site.description.slice(0, 46)}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
