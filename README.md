# Leaf UI 后台管理系统

基于 Vue 3、Vite、Pinia 和 Ant Design Vue 构建的后台管理系统前端。项目采用 `<script setup>` 单文件组件写法，包含动态菜单与路由、按钮权限、多页签缓存、消息中心、系统管理、服务监控、代码生成、开发文档和通用业务组件。

## 功能特性

- **三种菜单布局**
  - 默认模式：左侧完整菜单，右侧顶部栏和内容区。
  - 顶部模式：一级及多级菜单全部显示在顶部。
  - 分组模式：一级菜单显示在顶部，选中分组后在左侧显示对应子菜单。
- **主题配置**：支持系统主题色、圆角、字体大小、组件尺寸、菜单宽度、深色/浅色菜单主题。
- **独立顶部主题**：默认和分组模式可以通过 `topTheme` 单独控制顶部栏；顶部模式继续使用 `menuTheme`。
- **动态路由与菜单**：后台菜单数据驱动路由、菜单、面包屑和页签。
- **多页签与页面缓存**：支持页签切换、关闭、关闭其他、关闭全部、刷新和 KeepAlive 缓存。
- **权限控制**：支持基于权限字符的 `v-permission` 指令。
- **国际化**：使用 vue-i18n，内置中文和英文语言资源。
- **消息中心**：公告、系统通知、分页加载、未读数量统计，并通过 Pinia 在首页、顶部铃铛和详情页之间同步状态。
- **系统管理**：用户、角色、菜单、部门、岗位、数据字典、参数配置、消息管理和更新日志。
- **服务管理**：定时任务、任务日志、服务监控、缓存监控和运行日志。
- **开发工具**：代码生成、组件示例、数据库结构文档和工具集合。
- **通用组件**：在 Ant Design Vue 基础上封装了菜单、弹窗、表格、上传、裁剪、富文本、Cron 编辑器、代码查看器等组件。

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 核心框架 | Vue 3 |
| 构建工具 | Vite 6 |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| UI 组件库 | Ant Design Vue 4 |
| HTTP 请求 | Axios |
| 国际化 | vue-i18n |
| 富文本 | wangEditor 5 |
| 图表 | ECharts |
| 代码高亮 | highlight.js |
| 图片裁剪 | vue-cropper |
| 拖拽排序 | Sortable.js、vuedraggable |

## 环境要求

- Node.js 18 或更高版本，建议使用 Node.js 20 LTS。
- npm，或使用 pnpm。
- Java 后端服务默认运行在 `http://127.0.0.1:8081`。

项目同时包含 `package-lock.json` 和 `pnpm-lock.yaml`，以下命令默认使用 npm。

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发环境

```bash
npm run dev
```

Vite 会启动本地开发服务器。前端请求的 `/ServerAPi` 前缀由代理转发到 `http://127.0.0.1:8081`，并移除该前缀。

如果后端地址不同，请修改 `vite.config.js` 中 `server.proxy` 的 `target`。

### 3. 生产构建

```bash
npm run build
```

当前入口包含顶层 `await`。如果默认浏览器构建目标提示不支持顶层 `await`，可临时使用：

```bash
npx vite build --target esnext
```

### 4. 本地预览构建结果

```bash
npm run preview
```

## 环境变量

项目使用根目录 `.env` 文件：

| 变量 | 当前值 | 说明 |
| --- | --- | --- |
| `VITE_APP_TITLE` | `Leaf 模板` | 默认页面标题 |
| `VITE_APP_BASE_API` | `/ServerAPi` | Axios 基础路径及开发代理匹配前缀 |
| `VITE_APP_LANGUAGE` | `zh_CN` | 默认语言 |
| `VITE_APP_BACKEND_HOME` | `/backend` | 后台首页地址 |

`src/utils/request.js` 会读取 `VITE_APP_BASE_API` 作为 Axios 的 `baseURL`。常规响应由拦截器直接返回后端数据，`blob`、`arraybuffer` 和 `text/html` 响应返回完整响应对象。

## 目录结构

```text
leaf-ui-vue3
├─ public/                         # 公共静态资源
├─ src/
│  ├─ api/
│  │  └─ backend/                 # 后台接口模块
│  ├─ components/_ls/
│  │  ├─ antd/                    # 表格、弹窗、菜单、图标选择器等
│  │  ├─ common/                  # 上传、富文本、裁剪、Cron 编辑器
│  │  ├─ layout/                  # 表格操作栏等布局组件
│  │  ├─ viewer/                  # 代码查看器
│  │  └─ ls-components.js         # 公共组件导出
│  ├─ constants/                  # 常量
│  ├─ directives/                 # 权限等自定义指令
│  ├─ hooks/                      # 表格高度、内容高度等组合式函数
│  ├─ i18n/                       # 国际化配置和语言资源
│  ├─ layout/backend/             # 后台布局与页签
│  ├─ router/                     # 路由、守卫和动态路由
│  ├─ store/                      # Pinia Store
│  ├─ styles/                     # 全局样式
│  ├─ utils/                      # 请求、权限、主题、编辑器等工具
│  ├─ views/backend/              # 后台业务页面
│  ├─ App.vue
│  └─ main.js
├─ .env
├─ vite.config.js
└─ package.json
```

## 后台布局

布局入口位于 `src/layout/backend/index.vue`，根据 `config.menuMode` 选择布局：

| `menuMode` | 布局组件 | 说明 |
| --- | --- | --- |
| `Default` | `LayoutDefault.vue` | 左侧完整菜单，顶部栏独立使用 `topTheme` |
| `Top` | `LayoutTop.vue` | 顶部菜单，顶部和菜单统一使用 `menuTheme` |
| `Grouped` | `LayoutMix.vue` | 顶部一级菜单 + 左侧对应子菜单 |

系统设置面板位于 `src/layout/backend/components/LSRightDrawer.vue`，可调整：

- 菜单模式：默认、顶部、分组。
- 菜单主题和顶部主题。
- 菜单宽度及单菜单/多菜单展开方式。
- 全局主题色、圆角、字体大小和组件尺寸。
- 固定头部、多页签和页脚显示。

布局配置会保存到 `localStorage`，也可设置为服务端默认配置。

## 动态路由与权限

- 后端菜单数据在 `src/router/routes/backend.js` 中转换为路由。
- 路由组件使用动态导入，并自动注入 `LSBackendRoute-{菜单ID}` 名称，以配合 KeepAlive。
- 路由 `meta` 包含菜单标题、激活菜单、页面类型和缓存配置。
- `src/router/guard/backend.js` 处理后台页面标题和系统配置初始化。
- 操作按钮可使用 `v-permission` 或 `v-permission.disable` 控制显示和禁用。

## 状态管理

Pinia Store 位于 `src/store`：

- `store/_ls/store.js`：用户信息、权限、菜单树和系统配置。
- `store/_ls/message.js`：全局未读消息数、当前会话已读 ID 和列表刷新版本。

消息详情确认浏览成功后通过 `confirmRead(id)` 更新已读状态并重新查询未读数量，首页看板、菜单栏铃铛和消息列表会同步更新。

## 公共组件

`src/components/_ls` 中提供以下公开组件：

| 组件 | 说明 |
| --- | --- |
| `LSAntdIcon` | 根据名称动态渲染 Ant Design 图标 |
| `LSAntdIconPicker` | 支持搜索和分类的图标选择器 |
| `LSAntdMenu` | 根据数据递归渲染菜单 |
| `LSAntdModel` | 支持拖拽、全屏和圆角的增强弹窗 |
| `LSAntdTable` | 统一高度、分页和行点击的增强表格 |
| `LSTableOperator` | 表格操作栏、刷新、全屏、列显隐和表格插槽 |
| `LSUpload` | 多文件上传、大小/类型/数量校验和文件预览 |
| `LSUploadImage` | 图片上传、预览与可选裁剪 |
| `LSImageCropperModal` | 图片旋转、缩放、比例和圆形裁剪 |
| `LSWangEditor` | wangEditor 5 富文本封装 |
| `LSCronEditor` | Cron 表达式可视化编辑与解析 |
| `LSCodeViewer` | highlight.js 代码高亮查看器 |

完整预览、示例代码和属性说明位于：

```text
src/views/backend/_ls/developer/devDoc/components/componentExample
```

## 开发文档

开发文档入口为 `src/views/backend/_ls/developer/devDoc/index.vue`，包含：

- **组件文档**：12 个公开组件的交互预览、使用代码和属性说明。
- **数据库文档**：左侧表目录、右侧连续展示全部表结构与字段信息，支持点击定位和导出按钮。
- **工具文档**：开发辅助工具页面。

数据库文档暂未连接真实数据库，数据由以下接口模块提供：

```text
src/api/backend/_ls/developer/databaseDoc.js
```

当前接口返回结构：

```js
{
  data: [
    {
      createTime: '2026-12-08 17:53:13.0',
      autoIncrement: '9',
      tableComment: '测试-学生表',
      tableSchema: 'leaf.system.vue',
      tableName: 'test_student',
      tableRows: '8',
      columnList: [
        {
          columnType: 'int',
          isNullable: 'NO',
          columnComment: '学生ID',
          columnRemark: '',
          columnKey: 'PRI',
          columnName: 'student_id'
        }
      ]
    }
  ]
}
```

后续接入真实接口时，保持 `getDatabaseList()` 的返回结构即可。

## 业务模块

主要页面位于 `src/views/backend`：

- `home`：首页、数据看板、待办、公告、系统通知和更新日志。
- `_ls/personal`：个人中心和密码修改。
- `_ls/systemManage`：用户、角色、菜单、部门、岗位、数据字典、参数、消息和更新日志。
- `_ls/serverManage`：定时任务、任务日志、服务监控、缓存监控和日志查看。
- `_ls/developer`：代码生成、开发文档和组件示例。
- `_ls/error`：403、404、500 页面。

## 新增页面建议

1. 在 `src/views/backend/_ls/...` 下创建页面组件。
2. 在后台菜单管理中配置组件路径、访问地址、权限字符和是否缓存。
3. 路由会由菜单数据动态生成，无需在静态路由中重复注册。
4. 按钮权限通过 `v-permission` 绑定权限字符。
5. 需要缓存且刷新数据的页面可使用 `onActivated`。

## 常见问题

### 页面请求全部失败

确认后端服务已启动，并检查 `vite.config.js` 的代理地址是否为实际后端地址。

### 动态路由页面显示 404

检查菜单配置中的组件路径是否能映射到 `src/views/backend` 下的文件，以及菜单是否已分配给当前角色。

### 页面刷新后数据重复加载

缓存页面同时存在 `onMounted` 和 `onActivated` 时，首次进入可能触发两次。可根据业务需要只在 `onActivated` 中加载，或增加首次加载标记。

### 表格高度在刷新后不正确

项目提供 `src/hooks/_ls/useTableHeight.js`，会监听表格、父容器和表头尺寸，并在缓存页面重新激活时重新计算。新增表格页面建议复用该 Hook。
