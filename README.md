# 资产管理系统技术架构总纲

## 项目概述

本项目是基于 UniApp 开发的跨平台资产管理系统，采用 unibest 作为项目模板，具备良好的多端适配能力，支持 H5、微信小程序和 App 等多个平台。系统主要用于企业资产的管理、跟踪和维护，提供高效的资产生命周期管理解决方案。

## 技术栈

项目采用现代化前端技术栈，主要包括：

- **基础框架**：UniApp + Vue 3 + TypeScript
- **构建工具**：Vite 5
- **状态管理**：Pinia + 持久化插件
- **UI 组件库**：uv-ui
- **CSS 解决方案**：UnoCSS（原子化 CSS）
- **列表分页组件**：z-paging
- **数据请求**：@tanstack/vue-query
- **日期处理**：dayjs
- **代码规范**：ESLint + Prettier + StyleLint
- **Git 规范**：Husky + CommitLint

## 项目架构

项目采用了清晰的分层架构，遵循约定式开发的设计理念，包括布局系统、路由管理、请求拦截、数据流管理等模块，各模块之间职责明确，耦合度低。

### 目录结构及含义

```
AssetManageUniApp/
├── .github/             // GitHub 相关配置
├── .husky/              // Git Hooks 配置
├── .vscode/             // VS Code 编辑器配置
├── env/                 // 环境变量配置文件
├── screenshots/         // 项目截图
├── scripts/             // 构建和辅助脚本
├── src/                 // 源代码目录
│   ├── components/      // 全局组件
│   ├── hooks/           // 可复用的 Vue 组合式函数
│   ├── interceptors/    // 拦截器，包括请求、路由等
│   ├── layouts/         // 布局组件
│   ├── pages/           // 页面组件
│   ├── pages-sub/       // 分包页面组件
│   ├── service/         // 接口服务层
│   ├── static/          // 静态资源
│   ├── store/           // Pinia 状态管理
│   ├── style/           // 全局样式
│   ├── types/           // TypeScript 类型定义
│   ├── uni_modules/     // UniApp 插件模块
│   ├── utils/           // 工具函数
│   ├── App.vue          // 应用入口组件
│   ├── env.d.ts         // 环境变量类型声明
│   ├── main.ts          // 应用入口文件
│   ├── manifest.json    // UniApp 应用配置
│   ├── pages.json       // 页面和路由配置
│   ├── typings.d.ts     // 全局类型声明
│   ├── typings.ts       // 类型定义文件
│   └── uni.scss         // UniApp 全局样式变量
├── vite-plugins/        // 自定义 Vite 插件
├── .commitlintrc.cjs    // CommitLint 配置
├── .editorconfig        // 编辑器配置
├── .eslintignore        // ESLint 忽略配置
├── .eslintrc.cjs        // ESLint 配置
├── .eslintrc-auto-import.json // 自动导入 ESLint 配置
├── .gitignore           // Git 忽略配置
├── .npmrc               // NPM 配置
├── .prettierignore      // Prettier 忽略配置
├── .prettierrc.cjs      // Prettier 配置
├── .stylelintignore     // StyleLint 忽略配置
├── .stylelintrc.cjs     // StyleLint 配置
├── favicon.ico          // 网站图标
├── index.html           // HTML 入口文件
├── LICENSE              // 许可证
├── manifest.config.ts   // 应用配置文件
├── openapi-ts-request.config.ts // OpenAPI 配置
├── package.json         // 项目依赖配置
├── pages.config.ts      // 页面配置
├── pnpm-lock.yaml       // PNPM 依赖锁定文件
├── README.md            // 项目说明文档
├── tsconfig.json        // TypeScript 配置
├── uno.config.ts        // UnoCSS 配置
└── vite.config.ts       // Vite 配置
```

## 核心模块说明

### 1. 页面与路由

项目采用约定式路由，通过 `@uni-helper/vite-plugin-uni-pages` 插件实现，无需手动配置路由。页面文件放置在 `src/pages` 目录下，自动生成路由配置。大型应用可使用分包功能，将页面放置在 `src/pages-sub` 目录下。

### 2. 布局系统

项目使用 `@uni-helper/vite-plugin-uni-layouts` 插件实现布局系统，布局文件放置在 `src/layouts` 目录下。可以为不同页面设置不同的布局，提高页面复用性。

### 3. 状态管理

使用 Pinia 进行状态管理，并配合持久化插件实现数据持久化。状态模块放置在 `src/store` 目录下，按照业务功能进行模块化拆分。

### 4. 拦截器系统

项目封装了请求拦截器、路由拦截器和原型拦截器，分别处理接口请求、页面导航和全局方法注入，位于 `src/interceptors` 目录下：

- `request.ts`: 处理接口请求，包括请求头设置、错误处理等
- `route.ts`: 处理页面导航，实现登录拦截、权限控制等
- `prototype.ts`: 向全局注入工具方法

### 5. 服务层

服务层封装了与后端接口的交互逻辑，位于 `src/service` 目录下，按照业务模块进行划分，使用 `@tanstack/vue-query` 进行数据请求和缓存管理。

### 6. 样式系统

项目使用 UnoCSS 实现原子化 CSS，配合 SCSS 预处理器，提供高效、一致的样式解决方案。全局样式文件位于 `src/style` 目录下，变量配置在 `src/uni.scss` 中。

### 7. 工具函数

`src/utils` 目录下包含各种工具函数，如日期处理、数据转换、缓存管理等，提高代码复用性和可维护性。

## 多平台支持

项目支持多个平台，主要包括：

- **H5**：通过响应式设计，适配各种屏幕尺寸的浏览器
- **微信小程序**：提供原生体验的微信小程序版本
- **APP**：支持打包为 Android 和 iOS 原生应用

## 开发与构建

### 开发环境

- Node.js >= 18
- PNPM >= 7.30

### 常用命令

- 开发命令

  - `pnpm dev`: 启动 H5 开发服务器
  - `pnpm dev:mp-weixin`: 开发微信小程序
  - `pnpm dev:app`: 开发 App 应用

- 构建命令
  - `pnpm build`: 构建 H5 版本
  - `pnpm build:mp-weixin`: 构建微信小程序
  - `pnpm build:app`: 构建 App 应用

## 项目特色

1. **约定式开发**：通过约定优于配置的理念，减少冗余配置，提高开发效率
2. **TypeScript 支持**：全面使用 TypeScript，提供类型安全和更好的开发体验
3. **优秀的开发体验**：集成代码提示、自动格式化、统一配置等功能
4. **高性能**：使用 Vue 3 和 Vite 构建，提供优秀的性能体验
5. **原子化 CSS**：通过 UnoCSS 实现高效的样式开发
6. **多端适配**：一套代码，多端运行，降低开发和维护成本

## 后续规划

1. 持续优化性能和用户体验
2. 扩展更多平台支持
3. 增强组件库和工具函数
4. 完善文档和示例

---

> 注：本文档仅描述项目架构和技术栈，具体业务逻辑和功能需根据实际需求进行开发。
