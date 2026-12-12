import { defineCollection, z } from 'astro:content';

/** 文章：长文、技术文 */
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1).max(120),
    description: z.string().max(300).default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    category: z.string().default('未分类'),
    author: z.string().default(''),
    draft: z.boolean().default(false),
    pinned: z.boolean().default(false),
    cover: z.string().optional(),
    /** 是否收录到 RSS / 站内搜索，默认收录 */
    indexable: z.boolean().default(true),
  }),
});

/** 随笔：短内容，不进 RSS */
const notes = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1).max(120),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, notes };
