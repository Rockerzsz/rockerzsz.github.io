/**
 * 全站唯一配置入口。改这里就能换掉整站信息，不用翻组件。
 */
export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  /** 站点名（用于标题、Logo、页脚） */
  name: string;
  /** 一句话简介，用于首页 Hero 与 SEO description */
  description: string;
  /** 作者名 */
  author: string;
  /** 作者简介，用于关于页 */
  bio: string;
  /** 站点语言 */
  lang: string;
  /** 每页文章数 */
  pageSize: number;
  /** 导航 */
  nav: NavItem[];
  /** 社交链接，留空则不显示 */
  social: {
    github?: string;
    email?: string;
    rss?: string;
    twitter?: string;
    bilibili?: string;
  };
  /**
   * giscus 评论。留空字符串 = 关闭评论。
   * 获取方式：https://giscus.app 按仓库生成后把四个值抄过来。
   */
  giscus: {
    repo: string;            // 例：yourname/yourname.github.io
    repoId: string;
    category: string;        // 例：Announcements
    categoryId: string;
    mapping: 'pathname' | 'url' | 'title' | 'og:title' | 'specific';
    lang: string;
    theme: string;
  };
  /** 后台管理入口路径，默认 /admin */
  adminPath: string;
}

export const site: SiteConfig = {
  name: '天穹博客',
  description: '仰望天穹，记录技术实践、阅读笔记与一些不成体系的想法。',
  author: '天穹',
  bio: '一个喜欢抬头看天、低头写代码的人。这里是我的长期笔记区，写得慢，但尽量写准。',
  lang: 'zh-CN',
  pageSize: 10,
  nav: [
    { label: '首页', href: '/' },
    { label: '文章', href: '/blog' },
    { label: '随笔', href: '/notes' },
    { label: '标签', href: '/tags' },
    { label: '归档', href: '/archive' },
    { label: '关于', href: '/about' },
  ],
  social: {
    github: 'https://github.com/jin-cha-droid',
    email: 'mailto:hi@example.com',
    rss: '/rss.xml',
  },
  giscus: {
    repo: '',
    repoId: '',
    category: '',
    categoryId: '',
    mapping: 'pathname',
    lang: 'zh-CN',
    theme: 'preferred_color_scheme',
  },
  adminPath: '/admin',
};

/** 判断评论功能是否已配置 */
export const commentsEnabled = (): boolean => Boolean(site.giscus.repo && site.giscus.repoId);
