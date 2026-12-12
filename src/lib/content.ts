import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '@/site.config';

export type Post = CollectionEntry<'blog'>;
export type Note = CollectionEntry<'notes'>;

/** 生产环境过滤草稿 */
const visible = <T extends { data: { draft?: boolean } }>(items: T[]) =>
  import.meta.env.PROD ? items.filter((i) => !i.data.draft) : items;

const byDateDesc = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.getTime() - a.data.date.getTime();

/** 全部已发布文章，置顶优先 + 日期倒序 */
export async function getPosts(): Promise<Post[]> {
  const posts = visible(await getCollection('blog'));
  return posts.sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
    return byDateDesc(a, b);
  });
}

export async function getNotes(): Promise<Note[]> {
  return (visible(await getCollection('notes'))).sort(byDateDesc);
}

/** 分类 -> 文章数 */
export function groupByCategory(posts: Post[]) {
  const map = new Map<string, Post[]>();
  for (const p of posts) {
    const key = p.data.category || '未分类';
    map.set(key, [...(map.get(key) ?? []), p]);
  }
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
}

/** 标签 -> 文章数（按数量倒序） */
export function groupByTag(posts: Post[]) {
  const map = new Map<string, Post[]>();
  for (const p of posts) {
    for (const t of p.data.tags) {
      map.set(t, [...(map.get(t) ?? []), p]);
    }
  }
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
}

/** 按年份归档 */
export function groupByYear(posts: Post[]) {
  const map = new Map<number, Post[]>();
  for (const p of posts) {
    const y = p.data.date.getFullYear();
    map.set(y, [...(map.get(y) ?? []), p]);
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]);
}

/** 相关文章：同标签优先，其次同分类，最多 limit 篇 */
export function relatedPosts(current: Post, all: Post[], limit = 4): Post[] {
  const scored = all
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const shared = p.data.tags.filter((t) => current.data.tags.includes(t)).length;
      const sameCategory = p.data.category === current.data.category ? 1 : 0;
      return { p, score: shared * 2 + sameCategory };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || byDateDesc(a.p, b.p));
  return scored.slice(0, limit).map((x) => x.p);
}

/** 分页切片 */
export function paginate<T>(items: T[], page: number, size = site.pageSize) {
  const total = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), total);
  return {
    items: items.slice((current - 1) * size, current * size),
    page: current,
    total,
    hasPrev: current > 1,
    hasNext: current < total,
  };
}

/** 阅读时长（中文按字/分钟 400，英文按词/分钟 200） */
export function readingTime(body: string): number {
  const cjk = (body.match(/[\u4e00-\u9fa5\u3040-\u30ff]/g) ?? []).length;
  const words = (body.match(/[a-zA-Z0-9'-]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 200));
}

export function formatDate(d: Date, withTime = false): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const base = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return withTime ? `${base} ${pad(d.getHours())}:${pad(d.getMinutes())}` : base;
}

/** 供 JSON-LD / og:article 使用 */
export function toISO(d: Date): string {
  return d.toISOString();
}
