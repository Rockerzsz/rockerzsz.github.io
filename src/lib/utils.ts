import { site } from '@/site.config';

/** 拼出绝对 URL，避免 base 配置变化时手写出错 */
export function absUrl(path: string): string {
  const base = import.meta.env.SITE ?? 'https://example.com';
  if (/^https?:/.test(path)) return path;
  return new URL(path.replace(/^\//, ''), base.endsWith('/') ? base : base + '/').href;
}

export function pageUrl(path: string): string {
  if (/^https?:/.test(path) || path.startsWith('mailto:')) return path;
  return path.startsWith('/') ? path : `/${path}`;
}

/** 生成 Og:image 用的文本占位图（DiceBear 风格不需要外网依赖） */
export function ogImageUrl(title: string): string {
  const text = encodeURIComponent(title.slice(0, 40));
  return `${absUrl('/og')}?t=${text}`;
}

/** 转义 HTML，用于写 JSON-LD 的 description */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncate(s: string, n = 120): string {
  const clean = s.replace(/[#*`>[\]()_-]/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > n ? clean.slice(0, n) + '…' : clean;
}

/** 生成稳定 slug（后台新建文章时也会用到同一套规则） */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9\u4e00-\u9fa5-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export const SITE_NAME = site.name;
