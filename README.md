<div align="center">

# ProjectFlow

> *"Your projects are scattered — status in memory, tasks in sticky notes, branches buried in terminals. We made them flow."*

[![Windows 10+](https://img.shields.io/badge/Windows-10%20%2B-blue)](https://www.microsoft.com/windows)
[![React 19](https://img.shields.io/badge/React-19-61dafb)](https://react.dev)
[![Hono](https://img.shields.io/badge/Hono-4-ff6b6b)](https://hono.dev)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-c5f74f)](https://orm.drizzle.team)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://typescriptlang.org)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-0b7de0)](https://sqlite.org)
[![GitHub](https://img.shields.io/github/v/release/LiuBe-github/ProjectFlow?label=Release)](https://github.com/LiuBe-github/ProjectFlow/releases)

<br>

手上同时维护着好几个项目，<br>
状态靠记忆、待办散落在便签、仓库进度要开终端逐个看、<br>
隔久了想重新拾起，先要翻磁盘回忆当时在做什么？

**把项目信息、任务、Git、笔记收进一处，让它们自己流动起来 —— 欢迎来到 ProjectFlow。**

<br>

一个**纯本地、零云端依赖**的个人项目管理 Web 应用：在你自己电脑上起一个服务，浏览器打开即用。界面参照苹果官网设计语言（大量留白 + 毛玻璃导航 + 圆润卡片 + 深浅色双主题），技术栈为 **React 19 + TypeScript 前端 · Hono + Drizzle ORM + SQLite 后端**，对本地项目数据**只读不改写**。

[功能特性](#-功能特性) · [快速开始](#快速开始) · [使用说明](#使用说明) · [界面布局](#界面布局) · [技术架构](#-技术架构) · [目录结构](#-目录结构) · [纯净性说明](#-纯净性说明) · [更新日志](#-更新日志)

</div>

---

## 🧩 功能特性

| 功能 | 说明 |
|------|------|
| ✅ **项目登记** | 集中登记本地项目：名称、路径、状态、标签、技术栈、Git 远程地址、开始与预期结束时间、描述；同路径去重、路径实时校验 |
| ✅ **多视图列表** | 项目列表在**表视图**与**日历视图**间切换；按状态 / 标签筛选、按关键词搜索，10 秒内定位目标项目 |
| ✅ **日历视图** | 以**预期结束时间**把项目铺在月历上，色块连续横向延伸、随时间轴流动，逾期以条纹样式提示；顶部上一月 / 下一月 / 回到今天，下方收纳未安排项目 |
| ✅ **任务看板** | 待办 / 进行中 / 已完成三列看板，拖拽卡片流转状态、列内排序，创建、编辑、删除任务并支持优先级 |
| ✅ **Git 信息** | 项目详情页直接查看当前分支、工作区状态（修改 / 暂存 / 未跟踪）与最近 10 条提交；只读展示，绝不写入仓库 |
| ✅ **开发笔记** | 为每个项目沉淀多篇 Markdown 笔记，所见即所得编辑 + 停止输入自动保存；独立"相关链接"子区域（仅接受 http/https） |
| ✅ **标签管理** | 预置标签带「默认」徽章不可删，自定义标签一键删除；自动检测近似重复（忽略空格差异）并合并，项目关联自动迁移不丢失 |
| ✅ **全局搜索** | `Ctrl + K` 唤起居中搜索浮层，按项目名称 / 标签搜索，键盘选择直接跳转 |
| ✅ **深浅色主题** | 浅色 / 深色 / 跟随系统三态，切换即时生效并持久化，过渡动画平滑无闪烁 |

**贯穿全局**：苹果官网式视觉（玻璃导航栏 + 大圆角卡片 + 语义化双主题色板）· 操作反馈即时流畅 · 数据集中在统一目录便于备份迁移 · 纯本地监听本机端口，不暴露局域网。

---

## 快速开始

### 运行环境

需要 [Node.js 18+](https://nodejs.org)。**Git 信息**功能依赖本机已安装 [Git 命令行工具](https://git-scm.com)。

### 从源码运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务（后端 3000 + 前端 Vite 5173，热更新）
npm run dev
# 浏览器打开 http://localhost:5173

# 生产构建（前端产物输出到 dist/web）
npm run build
npm start          # 以 3000 端口提供构建产物
```

数据库表结构会在服务首次启动时**自动迁移**，无需手动执行；数据默认存放于项目的 `data/` 目录（也可通过环境变量 `LPM_DATA_DIR` 自定义）。

---

## 🖱 使用说明

| 操作 | 效果 |
|------|------|
| 导航栏「新建项目」 | 弹出登记表单，填写本地路径后提交（路径不存在会被阻止） |
| 表视图行 / 日历色块 / 卡片 | 点击进入项目详情页 |
| 列表页筛选区 | 状态胶囊一键切、标签下拉、关键词搜索；「管理标签」进入标签管理 |
| 日历视图顶部导航 | 上一月 / 下一月 / 「今天」回到当月 |
| 项目详情「任务」页签 | 拖拽卡片跨列变更状态、拖动排序，点击卡片编辑 |
| 项目详情「Git 信息」页签 | 查看分支、工作区变更统计与最近提交，点击「刷新」拉取最新状态 |
| 项目详情「笔记」页签 | 新建 / 编辑 Markdown 笔记（自动保存），管理相关链接 |
| `Ctrl + K` | 唤起居中全局搜索，键盘上下选择、回车跳转 |
| 导航栏主题切换 | 浅色 / 深色 / 跟随系统，即时生效并记忆 |

---

## 🖼 界面布局

```
┌──────────────────────────────────────────────────────┐
│  ⊞ ProjectFlow      🔍搜索项目  ⟨☀⟩  ⟨☽⟩  ⟨▦⟩  ＋新建  │  ← 毛玻璃吸顶导航
├──────────────────────────────────────────────────────┤
│                                                      │
│  项目                                                │
│  集中管理本地项目的进度、时间线与开发上下文            │
│                                                      │
│  [全部][调研中]...[维护中][已搁置]  ⋯标签筛选  [管理标签]  │
│  ┌────────────────────────────────────────────┐      │
│  │ 名称│状态│标签│本地路径│开始│预期结束│更新时间 │      │
│  │ 云笈│开发中│ 桌面  │ D:/...│ 08-10│ 08-30│…    │      │
│  └────────────────────────────────────────────┘      │
│                                                      │
│  日历视图                                            │
│  ┌────────────────────────────────────────────┐      │
│  │ 2026年8月            [今天][◀][▶]         │      │
│  │ 一 二 三 四 五 六 日                        │      │
│  │  10  11  12 ↓───────────────────→ 色块连续 │      │
│  │       ┌────────────────┐ 云笈·Clou…      │      │
│  │  └──┘ │ 云笈·CloudSatchel（底色条）        │      │
│  └────────────────────────────────────────────┘      │
│                                                      │
│  ┌────────┐  ┌────────┐  ┌────────┐                  │
│  │待办(3) │  │进行中(1)│  │已完成(5)│  ← 任务看板     │
│  └────────┘  └────────┘  └────────┘                  │
└──────────────────────────────────────────────────────┘
```

项目详情页：顶部元信息卡片（状态 / 标签 / 技术栈 / Git 远程外链 / 起止日期），主体为「任务 · Git 信息 · 笔记」三个页签。

---

## ⚙ 技术架构

| 模块 | 实现 |
|------|------|
| 前端 | React 19 + TypeScript + Vite + Ant Design 6 + TanStack Query，CSS 变量双主题（`src/web/`） |
| 后端 | Hono 4（`@hono/node-server`），REST 路由 + Zod 入参校验，单机监听本机端口 |
| 数据层 | SQLite（`better-sqlite3`）+ Drizzle ORM，启动时自动迁移，关系表/tags/多对多 project_tags |
| API 代理 | Vite `/api` 规则将请求代理到 3000 端口后端，前后端无缝联调 |
| 状态管理 | TanStack Query 服务端缓存 + Zustand（项目筛选 `projectStore` / 主题 `themeStore`） |
| 任务看板 | @dnd-kit/core + @dnd-kit/sortable 拖拽排序，跨列流转状态即时保存 |
| 富文本编辑 | Tiptap（@tiptap/react + starter-kit）所见即所得，Markdown 持久化 + 自动保存 |
| Git 只读 | simple-git 读取分支 / 工作区状态 / 提交历史，短期缓存 + 手动刷新；对仓库零写操作 |
| 标签去重 | 后端归一化（去空白）建标签，前端检测近似重复并提供合并接口，关联级联迁移 |
| 日期/日历 | dayjs 定制月历网格，事件色块按日期列跨度连续渲染，逾期条纹样式 |

> 设计约束（源自 PRD，对标 Apple HIG）：大留白 + 玻璃导航 + 大圆角卡片；语义化双主题变量，任何自定义色值均提供浅 / 深两套变体并禁用硬编码；文字对比度 ≥ 4.5:1；状态不以颜色为唯一传达手段；状态切换动画 150–300ms 且尊重系统"减弱动态效果"。

---

## 📁 目录结构

```
ProjectFlow/
├── package.json / vite.config.ts / tsconfig.json / drizzle.config.ts
├── src/
│   ├── shared/
│   │   └── types.ts                  ← 前后端共享 DTO / 类型
│   ├── server/                       ← 后端（Hono + Drizzle + SQLite）
│   │   ├── index.ts                  ← 服务入口，挂载路由
│   │   ├── config.ts                 ← 端口 / 数据目录配置
│   │   ├── db/
│   │   │   ├── index.ts              ← SQLite 连接 + 启动时自动迁移
│   │   │   ├── schema.ts             ← 表结构与关系（项目/任务/笔记/链接/标签）
│   │   │   └── migrations/           ← drizzle-kit 迁移文件
│   │   ├── routes/                   ← projects / tasks / tasks→git / notes / links / tags
│   │   ├── services/                 ← 业务逻辑（project / task / note / link / git）
│   │   └── lib/                      ← 错误处理 / Zod 校验 / git-cache
│   └── web/                          ← 前端（React 19）
│       ├── App.tsx / main.tsx / constants.ts
│       ├── pages/                    ← ProjectListPage（表/日历多视图）、ProjectDetailPage
│       ├── components/               ← TaskBoard、TaskCard、ProjectCalendar、ProjectFormModal、
│       │                               TagManagerModal、NoteEditor、NotesTab、LinksTab、
│       │                               GitInfoTab、GlobalSearch
│       ├── services/                 ← 各资源前端 service hooks（经 Vite /api 代理）
│       ├── stores/                   ← projectStore（筛选）、themeStore（主题）
│       └── styles/global.css         ← Apple 风格设计系统（变量 + 深浅主题）
└── README.md
```

---

## 🌿 纯净性说明

- **纯本地**：数据存于项目 `data/` 目录，服务仅监听本机地址，不暴露到局域网与公网，无任何云端依赖。
- **只读项目**：系统对登记的项目目录、源代码、Git 仓库**只读不改写**；Git 信息页签不提供任何写操作入口。
- **不碰注册表**：不写系统注册表；主题与筛选等偏好存于浏览器本地。
- **数据安全**：全部数据集中于统一数据目录（`LPM_DATA_DIR` 可重定向），支持整目录复制备份与迁移；数据库表结构启动时自动迁移，服务异常退出不损坏已保存数据。

---

## 技术栈速览

| 技术 | 用途 |
|------|------|
| React 19 · TypeScript · Vite | 前端框架与构建 |
| Ant Design 6 | UI 组件库（卡片 / 表单 / 弹窗 / 表格，Apple 风格定制） |
| TanStack Query · Zustand | 数据请求缓存与状态管理 |
| Hono 4 · @hono/node-server | 后端服务与 REST API |
| Drizzle ORM · better-sqlite3 | 数据持久化与迁移 |
| @dnd-kit | 任务看板拖拽 |
| Tiptap | 富文本 Markdown 编辑器 |
| simple-git | Git 仓库只读信息 |
| zod | 前后端入参校验 |

---

## 📜 更新日志

- **v0.3.0 (2026-08-20)**: 产品定名 ProjectFlow；项目状态扩展为软件工程全生命周期（调研/开发/测试/完成/维护/搁置）；新增开始与预期结束时间；标签改为预置多选；列表新增**表视图 + 日历视图**多视图切换
- **v0.2.0 (2026-08-20)**: 深浅色主题切换（浅色 / 深色 / 跟随系统）与现代化交互；对标 Apple HIG 设计规范落地；技术栈改为多选；新增 Git 仓库地址字段
- **v0.1.0 (2026-08-20)**: 首个版本——项目信息集中登记、任务看板拖拽、Git 只读信息、开发笔记与相关链接、标签管理、全局搜索

---

<div align="center">

Made with 🌊 by [LiuBe](https://github.com/LiuBe-github) · 界面设计参照苹果官网（Apple HIG）· PRD 见 [ProjectFlow-PRD](https://github.com/LiuBe-github/ProjectFlow)

</div>