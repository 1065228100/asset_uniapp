# package.json 配置说明文档

`package.json` 文件是 Node.js 项目的核心配置文件，它包含了项目的元数据和依赖信息。本文档详细说明了 AssetManageUniApp 项目中 package.json 各项配置的用处。

## 基础信息

```json
{
  "name": "assetmanageuniapp",
  "type": "commonjs",
  "version": "2.6.2",
  "description": "亿视资产管理系统"
}
```

| 字段          | 说明                                                 |
| ------------- | ---------------------------------------------------- |
| `name`        | 项目名称，用于标识项目，发布到 npm 时作为包名        |
| `type`        | 模块类型，`commonjs` 表示使用 CommonJS 模块规范      |
| `version`     | 项目版本号，遵循语义化版本规范 (Semantic Versioning) |
| `description` | 项目描述，简要说明项目用途                           |

## 开源许可和仓库信息

```json
"license": "MIT",
"repository": "https://github.com/feige996/unibest",
"repository-gitee": "https://gitee.com/feige996/unibest",
"repository-deprecated": "https://github.com/codercup/unibest",
"bugs": {
  "url": "https://github.com/feige996/unibest/issues"
},
"homepage": "https://feige996.github.io/unibest/"
```

| 字段                    | 说明                                         |
| ----------------------- | -------------------------------------------- |
| `license`               | 项目的开源许可证类型，MIT 是一种宽松的许可证 |
| `repository`            | 项目的 GitHub 仓库地址                       |
| `repository-gitee`      | 项目在码云 (Gitee) 上的仓库地址              |
| `repository-deprecated` | 已废弃的仓库地址                             |
| `bugs`                  | 问题追踪系统的 URL，用于提交 bug 报告        |
| `homepage`              | 项目官方网站或文档地址                       |

## 运行环境要求

```json
"engines": {
  "node": ">=18",
  "pnpm": ">=7.30"
}
```

`engines` 字段指定了项目运行所需的 Node.js 和包管理器 (pnpm) 的最低版本要求。

## 脚本命令

```json
"scripts": {
  "preinstall": "npx only-allow pnpm",
  "uvm": "npx @dcloudio/uvm@latest",
  "uvm-rm": "node ./scripts/postupgrade.js",
  "postuvm": "echo upgrade uni-app success!",

  // 开发环境命令
  "dev": "uni",
  "dev:h5": "uni",
  "dev:h5:ssr": "uni --ssr",
  "dev:app": "uni -p app",
  "dev:app-android": "uni -p app-android",
  "dev:app-ios": "uni -p app-ios",
  "dev:mp-weixin": "uni -p mp-weixin",
  // ... 其他开发环境命令

  // 构建命令
  "build": "uni build",
  "build:h5": "uni build",
  "build:h5:ssr": "uni build --ssr",
  "build:app": "uni build -p app",
  // ... 其他构建命令

  // 工具命令
  "prepare": "git init && husky install",
  "type-check": "vue-tsc --noEmit",
  "cz": "czg",
  "openapi-ts-request": "openapi-ts"
}
```

`scripts` 字段定义了可以通过 `npm run <命令>` 或 `pnpm <命令>` 执行的脚本命令：

| 命令类型         | 说明                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 前置钩子命令     | `preinstall` 确保只使用 pnpm 安装依赖                                                                                               |
| uni-app 管理命令 | `uvm` 系列命令用于升级 uni-app 框架                                                                                                 |
| 开发命令         | 以 `dev:` 开头的命令启动开发服务器，针对不同平台                                                                                    |
| 构建命令         | 以 `build:` 开头的命令构建生产环境代码，针对不同平台                                                                                |
| 工具命令         | `prepare`: Git hooks 安装<br>`type-check`: TypeScript 类型检查<br>`cz`: 提交信息规范工具<br>`openapi-ts-request`: 生成 API 请求代码 |

## Git Hooks 和代码质量工具配置

```json
"lint-staged": {
  "**/*.{html,vue,ts,cjs,json,md}": [
    "prettier --write"
  ],
  "**/*.{vue,js,ts,jsx,tsx}": [
    "eslint --cache --fix"
  ],
  "**/*.{vue,css,scss,html}": [
    "stylelint --fix"
  ]
}
```

`lint-staged` 配置在 Git 提交前对暂存区的文件进行代码格式化和检查：

| 文件类型                  | 使用工具                     |
| ------------------------- | ---------------------------- |
| HTML/Vue/TS/配置/Markdown | Prettier 格式化              |
| Vue/JS/TS/JSX/TSX         | ESLint 检查并自动修复        |
| Vue/CSS/SCSS/HTML         | Stylelint 检查并自动修复样式 |

## 依赖项解析

```json
"resolutions": {
  "bin-wrapper": "npm:bin-wrapper-china"
}
```

`resolutions` 字段用于解决依赖冲突，这里将 `bin-wrapper` 包替换为中国区适用的 `bin-wrapper-china`。

## 项目依赖

### 运行时依赖 (dependencies)

```json
"dependencies": {
  // uni-app 框架核心包
  "@dcloudio/uni-app": "3.0.0-4020920240930001",
  "@dcloudio/uni-components": "3.0.0-4020920240930001",
  // 各平台支持包
  "@dcloudio/uni-h5": "3.0.0-4020920240930001",
  "@dcloudio/uni-mp-weixin": "3.0.0-4020920240930001",
  // ... 其他平台

  // 工具库
  "@tanstack/vue-query": "^5.62.16",
  "abortcontroller-polyfill": "^1.7.8",
  "dayjs": "1.11.10",
  "qs": "6.5.3",

  // 状态管理
  "pinia": "2.0.36",
  "pinia-plugin-persistedstate": "3.2.1",

  // 视图框架
  "vue": "3.4.21",
  "uv-ui": "^1.1.20",
  "z-paging": "^2.8.4"
}
```

`dependencies` 字段列出了项目运行时所需的依赖包：

| 依赖类型     | 说明                               |
| ------------ | ---------------------------------- |
| uni-app 框架 | uni-app 核心包及各平台适配包       |
| 工具库       | 日期处理、网络请求、数据转换等工具 |
| 状态管理     | Pinia 状态管理及持久化插件         |
| UI 框架      | Vue 框架和 UI 组件库               |

### 开发依赖 (devDependencies)

```json
"devDependencies": {
  // 代码规范和提交工具
  "@commitlint/cli": "^18.6.1",
  "@commitlint/config-conventional": "^18.6.3",
  "husky": "^8.0.3",
  "lint-staged": "^15.2.10",
  "czg": "^1.9.4",

  // TypeScript 相关
  "@types/node": "^20.17.9",
  "@types/wechat-miniprogram": "^3.4.8",
  "typescript": "^5.7.2",
  "vue-tsc": "^1.8.27",

  // 代码质量工具
  "eslint": "^8.57.1",
  "eslint-config-prettier": "^9.1.0",
  // ... 其他 ESLint 插件
  "stylelint": "^16.11.0",
  // ... 其他 Stylelint 插件

  // 构建工具
  "vite": "5.2.8",
  "@dcloudio/vite-plugin-uni": "3.0.0-4020920240930001",
  "@uni-helper/vite-plugin-uni-pages": "0.2.20",
  // ... 其他 Vite 插件

  // CSS 预处理和后处理
  "sass": "1.77.8",
  "postcss": "^8.4.49",
  "autoprefixer": "^10.4.20",

  // 工具链优化
  "unocss": "^0.58.9",
  "terser": "^5.36.0"
}
```

`devDependencies` 字段列出了项目开发过程中使用的依赖包：

| 依赖类型   | 说明                                              |
| ---------- | ------------------------------------------------- |
| 代码规范   | 提交信息规范、Git hooks、代码格式化工具           |
| TypeScript | 类型定义、类型检查工具                            |
| 代码质量   | ESLint (JS/TS 代码检查)、Stylelint (CSS 代码检查) |
| 构建工具   | Vite 及 uni-app 相关插件                          |
| 样式处理   | SASS 预处理器、PostCSS 后处理器                   |
| 性能优化   | UnoCSS 原子化 CSS、Terser 代码压缩                |

## 总结

AssetManageUniApp 项目的 package.json 文件采用了现代前端工程化实践，通过合理配置：

1. 明确了项目元数据和基本信息
2. 提供了丰富的开发、构建脚本，支持多平台开发
3. 集成了代码质量工具链，确保代码规范
4. 使用 Git Hooks 自动化提交前检查
5. 配置了完善的依赖管理，包括运行时和开发时依赖

通过这些配置，项目实现了高效的开发流程和严格的代码质量控制。
