export interface NavLink {
  label: string;
  enLabel: string;
  href: string;
}

export const siteConfig = {
  name: 'Sun Lin',
  author: 'Sun Lin',
  handle: 'sunlin.dev',
  role: 'Design Engineer · Writing & Selected Work',
  location: 'Shanghai, CN',
  timezone: 'Asia/Shanghai',
  titleSuffix: 'Sun Lin — Winter Archive · Writing & Work',
  description:
    '独立前端工程师与界面系统构建者的个人主页：记录技术架构长文、产品工程实践与克制的视觉实验。',
  heroTitle: 'Sun Lin',
  heroSubtitle: 'DESIGN ENGINEER · TECH WRITING & SELECTED WORK',
  heroHint: 'MOVE LIGHT TO EXPLORE · SCROLL DOWN',
  email: 'hello@example.com',
  github: 'https://github.com',
  x: 'https://x.com',
  navLinks: [
    { label: '首页', enLabel: 'Home', href: '/' },
    { label: '作品', enLabel: 'Work', href: '/work' },
    { label: '文章', enLabel: 'Writing', href: '/writing' },
    { label: '画廊', enLabel: 'Gallery', href: '/gallery' },
    { label: '关于', enLabel: 'About', href: '/about' },
  ] satisfies NavLink[],
} as const;
