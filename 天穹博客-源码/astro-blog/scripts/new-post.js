#!/usr/bin/env node
/**
 * 新建一篇文章骨架。
 * 用法：
 *   npm run new -- "我的第一篇文章"
 *   npm run new -- "标题" --tags astro,博客 --category 技术笔记 --notes
 *
 * 文件名规则：YYYY-MM-DD-slug.md，slug 由标题生成（中文保留，空格转短横）。
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const argv = process.argv.slice(2);
const positional = argv.filter((a) => !a.startsWith('--'));
const flag = (name, def = '') => {
  const i = argv.findIndex((a) => a === `--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : def;
};
const has = (name) => argv.includes(`--${name}`);

const title = positional.join(' ').trim();
if (!title) {
  console.error('用法: npm run new -- "文章标题" [--tags a,b] [--category 分类] [--notes]');
  process.exit(1);
}

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9\u4e00-\u9fa5-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const slug = slugify(title) || 'post';
const isNote = has('notes');
const dir = join(root, 'src/content', isNote ? 'notes' : 'blog');
const file = join(dir, isNote ? `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${slug}.md` : `${date}-${slug}.md`);

if (existsSync(file)) {
  console.error(`已存在：${file}`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });

const tags = flag('tags', '')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);

const fm = isNote
  ? [
      '---',
      `title: "${title.replace(/"/g, '\\"')}"`,
      `date: ${date}`,
      `tags: [${tags.join(', ')}]`,
      'draft: false',
      '---',
      '',
      '写点什么…',
      '',
    ]
  : [
      '---',
      `title: "${title.replace(/"/g, '\\"')}"`,
      'description: ""',
      `date: ${date}`,
      `category: ${flag('category', '技术笔记')}`,
      `tags: [${tags.join(', ')}]`,
      'author: ""',
      'cover: ""',
      'pinned: false',
      'draft: true',
      'indexable: true',
      '---',
      '',
      '## 先说结论',
      '',
      '正文从这里开始。（写完记得把 draft 改成 false）',
      '',
      '```ts',
      '// 代码块示例',
      'const hello = "world";',
      '```',
      '',
    ];

writeFileSync(file, fm.join('\n'), 'utf8');
console.log(`✓ 已创建 ${file.replace(root + '/', '')}`);
console.log(isNote ? '  随笔默认公开；保存后 push 即可上线。' : '  文章默认是草稿（draft: true），写好后再改为 false。');
