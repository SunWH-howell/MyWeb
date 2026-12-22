export interface NavLink {
  label: string;
  enLabel: string;
  href: string;
}

export const siteConfig = {
  name: 'Lin Studio',
  author: 'Sun Lin',
  handle: 'sunlin.dev',
  role: 'Design Engineer & Systems Builder',
  location: 'Shanghai, CN',
  timezone: 'Asia/Shanghai',
  titleSuffix: 'Sun Lin — Tech Writing & Selected Work',
  description:
    '独立前端工程师与界面系统构建者的个人主页：记录技术架构长文、产品工程实践与克制的视觉实验。',
  heroEyebrow: 'PERSONAL ARCHIVE // 2026',
  heroHeadline: 'Code as Craft,\nInterface as Form.',
  heroLead:
    '专注于前端架构、设计系统与高速 Web 交互体验。在这里记录系统性的技术长文，并归档已上线的产品与视觉实验。',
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
