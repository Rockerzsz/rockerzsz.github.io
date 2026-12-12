/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** 可选：访问统计写入端点（Cloudflare Worker / Vercel Function 地址） */
  readonly PUBLIC_ANALYTICS_ENDPOINT?: string;
  /** 可选：站点已验证的域名列表，逗号分隔 */
  readonly PUBLIC_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
