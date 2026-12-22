# webV1 — 融合版个人站归档（技术博客 + 作品集 + 极简画廊）

> **状态**：已归档（2026-12-20）  
> **定位**：兼顾「技术博客 / 长文写作」与「作品集 / 视觉展示」的个人网站 V1 起步工程。

---

## 一、参照网站与设计来源

灵感筛选自设计聚合平台 **[landing.love](https://www.landing.love/)**（参考其 `Portfolio`、`Minimal`、`section/blog` 等分类），最终融合了以下 **3 个核心参照站点**的布局与设计语言：

### 1. [peterbauman.art](https://peterbauman.art/) — 12 栏细线索引与配色基底
- **landing.love 详情页**：https://www.landing.love/sites/peterbauman/#s2
- **借鉴要点**：
  - 暗黑默认基底（`#070708`）、暖白主文字（`#f3f1ea`）与单一亮黄强调色（`#f6d51e`）；
  - **12 栏 CSS Grid + 7/5 非对称分栏**，用 `1px` 水平细线（`--rule`）替代传统大面积阴影卡片；
  - 列表行悬停时左侧滑出高亮指示条，并与右侧 Sticky 预览舞台联动；
  - 技术文章列表页（`/writing`）采用**按年份吸顶分组**的紧凑索引结构与等宽数字对齐（`tabular-nums`）。
- **取舍**：未照搬原站的 Three.js 3D WebGL 卡片墙与 Web Audio 合成音效，改为轻量的 2D Sticky 预览面板以保持极低运行时开销。

### 2. [carterogunsola.com/writing](https://carterogunsola.com/writing) — 顶栏工具壳、`⌘K` 与长文阅读室
- **landing.love 详情页**：https://www.landing.love/sites/carterogunsola/
- **借鉴要点**：
  - 顶部悬浮胶囊导航 + 左侧极客风等宽微状态条（`LOCAL::HH:MM`）+ 明/暗双主题切换；
  - **`⌘K` / `Ctrl+K` 全局命令面板**（快速检索页面、作品、文章及切换主题）；
  - **技术长文阅读室（`/writing/[id]`）**：左侧 `235px` 吸顶目录（`TABLE OF CONTENT` + 滚动高亮）+ 中间 `816px` 居中纸面正文区，内置 `N°` 序号、细线边框 `TL;DR` 提要块与 Expressive Code 代码块。
- **取舍**：原站 `/writing` 首页使用 3D 文件夹轮播，考虑文章增多后的检索效率，V1 改用 Peter 风格的年份细线索引；也未引入 PartyKit 多人实时光标。

### 3. [ped.ro/shooting](https://ped.ro/shooting) — `688px` 极简单栏视觉流
- **landing.love 详情页**：https://www.landing.love/sites/ped/
- **借鉴要点**：
  - 极度克制的 **`688px` 居中单栏纵向流**，零边框、零圆角（`0px`）、无弹窗打扰；
  - 横图撑满 `688px` 主栏，竖图居中收束至 `520px`；
  - 应用于 **画廊页（`/gallery`）** 与 **作品详情页（`/work/[id]`）** 的视觉切片展示。

---

## 二、本项目采用的 Web 前端技术栈

### 核心框架与依赖（见 `package.json`）
- **Astro `^7.4.14`**：静态站点生成（SSG），零冗余前端框架运行时。
- **Astro Content Layer + Zod**：在 `src/content.config.ts` 中通过 `glob` loader 与 `astro/zod` 对文章（`writing`）和作品（`work`）集合做构建期强类型校验。
- **`@astrojs/mdx` `^8.1.6`**：支持以 `.mdx` / `.md` 编写技术文章与项目详情。
- **`astro-expressive-code` `^0.44.4`**：构建期语法高亮（基于 Shiki），同时生成暗色（`github-dark-default`）与亮色（`github-light-default`）双主题变量，联动 `html[data-theme]`，自带代码复制按钮。
- **`@astrojs/rss` `^4.0.20`**：自动生成 `/rss.xml` 订阅源。
- **TypeScript `^5.8.0` + `@astrojs/check`**：严格类型配置与静态检查。

### 架构与交互实现
- **原生现代 CSS（无 Tailwind / 无 CSS-in-JS）**：
  - `src/styles/tokens.css`：暗黑（默认）/ 纸白双主题 CSS Design Tokens；
  - `src/styles/global.css`：12 栏 CSS Grid、`clamp()` 流式间距、`color-mix()` 色彩派生、`tabular-nums` 等宽数字、细线行交互、长文 `.prose` 样式及 `prefers-reduced-motion` 适配。
- **Astro View Transitions（`ClientRouter`）**：在 `BaseLayout.astro` 中开启近似 SPA 的无刷新页面过渡，并配合 `<head>` 内联脚本 + `astro:after-swap` 实现无闪烁主题持久化。
- **零第三方依赖 `⌘K` 命令面板**：`src/components/CommandMenu.astro` 基于浏览器原生 `<dialog>.showModal()` 与轻量 TypeScript 实现，包含纯内存检索、中文 IME `isComposing` 防误触、键盘 `↑↓↵` 循环高亮及幂等事件绑定（兼容 View Transitions）。
- **目录滚动高亮**：文章页右侧正文与左侧 TOC 通过 `IntersectionObserver` 联动，切页时自动重新初始化并清理旧观察器。
- **本地视觉资源**：`public/media/` 下 7 张极简几何风格 SVG 占位素材，无外部图床依赖。
- **字体**：Google Fonts 加载 `Instrument Serif`（衬线大标题）、`Space Grotesk`（正文与 UI）、`JetBrains Mono`（等宽标签/时间/代码），并配置系统中文与西文回退栈。

---

## 三、目录与路由结构

```text
webV1/
├── astro.config.mjs            # Astro、Expressive Code、MDX 配置
├── src/
│   ├── site.config.ts          # 个人资料、社交链接与导航配置
│   ├── content.config.ts       # writing / work 内容集合 Schema
│   ├── styles/
│   │   ├── tokens.css          # 双主题 Design Tokens
│   │   └── global.css          # 12 栏栅格、细线行、画廊与正文样式
│   ├── layouts/BaseLayout.astro
│   ├── components/
│   │   ├── Header.astro        # 顶栏 HUD、胶囊导航、⌘K 与主题切换
│   │   ├── Footer.astro
│   │   └── CommandMenu.astro   # 原生 <dialog> 命令面板
│   ├── content/
│   │   ├── writing/            # 3 篇示例中文技术长文 (MDX)
│   │   └── work/               # 3 个示例作品案例 (MDX)
│   └── pages/
│       ├── index.astro         # /           首页（7/5 分栏 + Sticky 预览）
│       ├── work/
│       │   ├── index.astro     # /work       作品集索引
│       │   └── [id].astro      # /work/[id]  项目详情（688px 单栏流）
│       ├── writing/
│       │   ├── index.astro     # /writing    按年份分组 + 标签筛选
│       │   └── [id].astro      # /writing/[id] 阅读室（TOC + 816px 纸面）
│       ├── gallery.astro       # /gallery    极简单栏画廊
│       ├── about.astro         # /about      关于与经历
│       └── rss.xml.ts          # /rss.xml    RSS 订阅源
└── public/media/               # 7 张本地 SVG 视觉素材
```

---

## 四、本地运行与验证记录

在 `webV1` 目录下执行：

```powershell
# 启动本地开发服务器
npm run dev

# 类型与模板检查
npm run check

# 生产构建（输出至 dist/）
npm run build

# 本地预览构建产物
npm run preview
```

**归档前验证结果**（`astro check` & `astro build`）：
- `npm run check`：0 errors、0 warnings（仅 2 条 Zod v4 关于 `z.string().url()` 的弃用提示）；
- `npm run build`：成功生成全部 11 个静态页面与 `/rss.xml`；
- 产物校验：`cmdk-dialog`、主题初始化脚本、`expressive-code` 代码块、`TABLE OF CONTENT`、`TL;DR`、RSS 三篇文章与 7 个 `/media/*.svg` 均已核实完整。
