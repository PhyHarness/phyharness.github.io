// 语言路由。英文是默认语言，URL 不带前缀；中文一律在 /zh/ 下。
// 页面上的切换链接和 <head> 里的偏好记忆都走同一套规则。

export const LOCALES = ['en', 'zh'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_STORAGE_KEY = 'locale-preference';

// 中英文标签 slug 对照表，切换语言时对上同一组文章的标签页。
// 键和值都是 decode 之后的 slug，不是百分号编码。
export const TAG_SLUG_ALT: Record<string, string> = {
  王阳明: 'wang-yangming',
  致良知: 'liangzhi',
  心学: 'school-of-mind',
  第一性原理: 'first-principles',
  'wang-yangming': '王阳明',
  liangzhi: '致良知',
  'school-of-mind': '心学',
  'first-principles': '第一性原理',
  大模型推理: 'llm-inference',
  'llm-inference': '大模型推理',
  提示词: 'prompting',
  prompting: '提示词',
  上下文: 'context',
  context: '上下文',
  射频设计: 'rf-design',
  'rf-design': '射频设计',
  电磁仿真: 'em-simulation',
  'em-simulation': '电磁仿真',
  黎曼猜想: 'riemann-hypothesis',
  'riemann-hypothesis': '黎曼猜想',
  人机协作: 'human-ai-collaboration',
  'human-ai-collaboration': '人机协作',
  毫米波雷达: 'mmwave-radar',
  'mmwave-radar': '毫米波雷达',
  AI硬件: 'ai-hardware',
  'ai-hardware': 'AI硬件',
  生命体征: 'vital-signs',
  'vital-signs': '生命体征',
  相控阵: 'phased-array',
  'phased-array': '相控阵',
  端侧AI: 'edge-ai',
  'edge-ai': '端侧AI',
};

export function decodePath(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export function localeFromPath(pathname: string): Locale {
  const path = decodePath(pathname || '/');
  if (path === '/zh' || path.startsWith('/zh/')) return 'zh';
  return 'en';
}

export function useLocale(current: string | undefined, pathname: string): Locale {
  if (current === 'en' || current === 'zh') return current;
  return localeFromPath(pathname);
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'zh' : 'en';
}

/** 去掉 /zh 前缀，得到两种语言共用的路径。 */
export function stripLocale(pathname: string): string {
  const path = decodePath(pathname || '/');
  if (path === '/zh' || path === '/zh/') return '/';
  if (path.startsWith('/zh/')) {
    const rest = path.slice(3);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return path || '/';
}

function ensureSlash(path: string): string {
  const hashIdx = path.indexOf('#');
  const base = hashIdx >= 0 ? path.slice(0, hashIdx) : path;
  const hash = hashIdx >= 0 ? path.slice(hashIdx) : '';
  if (base === '/' || base === '') return `/${hash}`;
  if (/\.[a-z0-9]+$/i.test(base)) return `${base}${hash}`;
  return `${base.endsWith('/') ? base : `${base}/`}${hash}`;
}

/** path 必须是不带语言前缀的站内路径。 */
export function localizePath(path: string, locale: Locale): string {
  const bare = ensureSlash(path.startsWith('/') ? path : `/${path}`);
  if (locale === 'en') return bare;
  if (bare === '/') return '/zh/';
  return `/zh${bare}`;
}

/** 标签 slug 换成目标语言那一侧。对照表是双向的，已经在目标语言上的 slug 保持不动。 */
export function tagSlugFor(slug: string, target: Locale): string {
  const mapped = TAG_SLUG_ALT[slug];
  if (!mapped) return slug;
  const mappedIsZh = /[^\u0000-\u007f]/.test(mapped);
  if (target === 'zh') return mappedIsZh ? mapped : slug;
  return mappedIsZh ? slug : mapped;
}

/** 当前 URL 在目标语言下的对应地址。 */
export function alternatePath(pathname: string, target: Locale): string {
  let bare = stripLocale(pathname);
  const tag = bare.match(/^\/tags\/([^/]+)\/?$/);
  if (tag) bare = `/tags/${tagSlugFor(tag[1], target)}/`;
  return localizePath(bare, target);
}
