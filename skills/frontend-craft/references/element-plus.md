# Element Plus 组件选型与工程规范

Vue 3 前端项目默认从 **Element Plus** 选用基础与业务交互组件。优先复用官方能力与语义，不重复造轮子，也不在同一项目混用第二套通用 UI 组件库。

## 选型三层策略

1. **核心交互原语直接使用 Element Plus**：表格、树、日期时间、复杂下拉、分页、弹窗、抽屉、表单校验等高逻辑组件一律选用 Element Plus，严禁手写低可靠替代品。
2. **业务高频约定做薄封装**：仅当同一业务模式跨 2+ 页面复用（如统一带权限与加载态的提交按钮、统一筛选工具条、统一带列配置与空态的数据表格）时，在 Element Plus 外包一层薄 SFC，保留透传 props/slots/emits 与完整 TypeScript 类型。
3. **纯排版与轻展示用原生语义 HTML + CSS**：标题、段落、网格布局、定制数据可视化容器（如电流图画布）直接用原生语义元素 + CSS Grid/Flex，不为简单盒子强套重组件。

## 业务意图 → Element Plus 组件映射表

| 业务意图 | 首选 Element Plus 组件 | 选型与使用要点 |
| --- | --- | --- |
| 轻量说明 / 图标提示 | `el-tooltip` | 仅放纯文本短提示；含链接或操作时改用 `el-popover` |
| 带操作气泡 / 轻量筛选卡 | `el-popover` | 明确触发方式与焦点关闭，不塞入复杂长表单 |
| 短暂操作结果 | `ElMessage` | 真实成功后触发；开启 `grouping: true` 防重复堆叠 |
| 后台结果 / 需停留阅读的系统通知 | `ElNotification` | 重要失败不自动关闭（`duration: 0`），提供可点击定位 |
| 区域/全局持续提示 | `el-alert` | 放在受影响区块附近，不把所有提示硬顶在页面最上方 |
| 紧邻单触发器的轻量确认 | `el-popconfirm` | 写明具体动作与对象，不用“确定/取消”空泛文案 |
| 集中决策 / 小任务表单 / 不可逆确认 | `el-dialog` / `ElMessageBox` | 编辑态默认 `:close-on-click-modal="false"` 防误触丢稿；配合 `destroy-on-close` 避免脏状态残留 |
| 保留列表上下文的详情查看与编辑 | `el-drawer` | 替代深层路由跳转的首选；宽度按内容选 480–720px，关闭后恢复原列表焦点 |
| 表单与校验 | `el-form` + `el-form-item` | 保留可见 `label`，合理用 `label-position="top"` 应对中英混排或窄抽屉；校验使用官方 `rules` 与 `scroll-to-error` |
| 单选 / 少量互斥切换 | `el-radio-group` / `el-segmented` | 2–5 个视图或模式切换优先 `el-segmented`，表单互斥项用 `el-radio-group` |
| 多选 / 开关 | `el-checkbox-group` / `el-switch` | 即时生效用 `el-switch` 并绑 `:loading` 与 `:before-change`；需提交生效用 `el-checkbox` |
| 下拉 / 大数据量选择 | `el-select` / `el-select-v2` | 选项 >20 开启 `filterable`；超千条选项改用虚拟化 `el-select-v2` |
| 日期 / 范围选择 | `el-date-picker` | 提供合理快捷选项（`shortcuts`）与时区/格式显式约束 |
| 结构化数据比较与批量操作 | `el-table` / `el-table-v2` | 常规数据用 `el-table` 并设明确 `row-key` 支撑跨页选择（`reserve-selection`）；超大数据集用 `el-table-v2` |
| 分页 | `el-pagination` | 筛选/排序变化时重置 `current-page = 1`；总数未知时不编造总条数 |
| 树形目录 / 权限 / 组织 | `el-tree` / `el-tree-v2` | 明确 `node-key` 与搜索过滤，超大树用 `el-tree-v2` |
| 只读详情键值展示 | `el-descriptions` | 比手写两栏 div 更齐整，配合 `el-tag` 展示状态 |
| 模块导航 / 页内视图 / 路径 | `el-menu` / `el-tabs` / `el-breadcrumb` | 侧栏用 `el-menu`（可折叠），二级视图用 `el-tabs`，L3 详情必配 `el-breadcrumb` |
| 状态与加载兜底 | `el-skeleton` / `el-empty` / `el-result` / `el-tag` | 首次加载用 `el-skeleton` 占位防 CLS；空态按原因配不同文案与操作槽位 |
| 全局语言 / 密度 / 弹窗上限 | `el-config-provider` | 根部统一配置 `:locale="zhCn"`、`:size`（对应密度档位）与 `:message="{ max: 3 }"` |

## 主题、Token 与无补丁样式规范

- **唯一真源映射**：将项目语义 Token 直接映射到 Element Plus 官方 CSS 变量（`:root` 覆写 `--el-color-primary`、`--el-color-success/warning/danger/info`、`--el-bg-color*`、`--el-text-color-*`、`--el-border-color*`、`--el-border-radius-base`、`--el-font-family`），或通过 SCSS `@forward 'element-plus/theme-chalk/src/common/var.scss' with (...)` 编译期定制。
- **暗色模式**：引入 `element-plus/theme-chalk/dark/css-vars.css`，在 `<html>` 切换 `dark` 类，并在 `html.dark` 中同步覆盖自定义语义 Token，不手写第二套分散的暗色选择器。
- **局部覆写用组件级 CSS 变量**：每个组件均暴露 `--el-[component]-*` 变量（如 `--el-table-row-hover-bg-color`、`--el-button-border-color`、`--el-dialog-padding-primary`），优先在组件外层 class 上覆写这些变量。
- **严禁样式补丁**：
  - 禁止用 `!important` 暴力覆盖 Element Plus 默认样式；
  - 禁止无节制使用 `:deep(.el-xxx__inner ...)` 穿透内部 DOM 结构（升级易碎）；确实需要调整布局时，优先检查官方 `props`、`slots` 和组件级 CSS 变量，仅在官方无入口时于明确作用域类名下使用最小粒度的 `:deep()` 并注明原因；
  - 禁止手动写 `z-index: 99999` 抢盖弹窗/下拉层，统一交由 `el-config-provider` 的 `z-index` 基线与 `teleported` 管理。

## 按需引入与体积控制

- 优先使用 `unplugin-vue-components` + `unplugin-auto-import`（`ElementPlusResolver`）实现组件与样式按需加载，避免全量 `import ElementPlus` 拖大首屏包体。
- 图标统一使用 `@element-plus/icons-vue` 或项目既定单一图标集，不混用多套风格迥异的图标或用 Emoji 代替业务图标。

## 本轮走查示例

检查页面是否存在手写表格/弹窗替代 Element Plus 的情况 → 替换为对应组件；检查样式文件是否含 `!important` 或多层 `:deep(.el-*)` → 改用 `--el-*` Token 或官方 props；验证 `el-drawer` / `el-dialog` 打开关闭焦点正常且无层级遮挡。
