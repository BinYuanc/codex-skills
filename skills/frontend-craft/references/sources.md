# 参考来源与组合方式

这些模块是针对产品前端整理的中文决策规则，保留原始来源供按需核对；不是对某个组件库 API、品牌规范或标准合规的完整复制。文档核对日期：2026-10-23。

## 怎么组合

- `frontend-craft` 作为本用户产品前端的主入口；只读本轮相关模块，小改直接完成。现有 `frontend-design` 继续负责有需要的视觉方向。
- `impeccable` 用于明确的方案塑造、视觉评审、审计或精修。需要时选择一个目的，如 `critique` 或 `polish`，不为每次开发串行运行全套命令。
- `fixing-accessibility` 用于实际的键盘、名称、焦点、表单语义问题；`fixing-motion-performance` 用于动效卡顿或有相关实现的性能检查。不要求每次改文案都加载。
- 用户要求、既有产品行为和项目约束优先。外部设计偏好、检测器提示是判断依据，不是无条件否定既有字体、配色、技术栈或交互的标准。
- 组件库若已采用，使用其当前版本组件与行为。没有采用时先借鉴交互原则，不因为引用 Ant Design、Cloudscape 或 Carbon 就迁移框架或安装整套 UI 依赖。
- APG 提供组件行为示范与语义指导，不能仅通过静态属性检查宣称达到全部 WCAG 合规。实际设备、辅助技术和产品流程仍需按范围验证。

## Ant Design：企业业务模式

- [GitHub](https://github.com/ant-design/ant-design)
- [消息与反馈](https://ant.design/docs/spec/research-message-and-feedback-cn/)
- [表单设计研究源码](https://github.com/ant-design/ant-design/blob/master/docs/spec/research-form.zh-CN.md)
- [数据录入](https://github.com/ant-design/ant-design/blob/master/docs/spec/data-entry.zh-CN.md)
- [数据列表](https://github.com/ant-design/ant-design/blob/master/docs/spec/data-list.zh-CN.md)
- [导航模式](https://github.com/ant-design/ant-design/blob/master/docs/spec/research-navigation.zh-CN.md)

部分研究内容属于探索模式。提取信息组织和行为依据，不照搬所有数量阈值、品牌视觉或历史版本建议。

## Cloudscape：复杂工作台与 Agent

- [GitHub](https://github.com/cloudscape-design/components)
- [通用与资源管理模式目录](https://cloudscape.design/patterns/)
- [用户反馈](https://cloudscape.design/patterns/general/user-feedback/)
- [未保存变更](https://cloudscape.design/patterns/general/unsaved-changes/)
- [Gen AI 模式目录](https://cloudscape.design/gen-ai/)
- [生成式 AI 聊天](https://cloudscape.design/gen-ai/patterns/generative-ai-chat/)
- [用户授权动作](https://cloudscape.design/gen-ai/patterns/user-authorized-actions/)
- [成果预览](https://cloudscape.design/gen-ai/patterns/artifact-previews/)
- [Agent 管理](https://cloudscape.design/gen-ai/patterns/agent-management/)

将授权摩擦与实际风险、已有授权对应；不因参考图中出现某种权限范围就自动授权真实操作。过程展示限可验证摘要，不暴露内部推理。

## WAI-ARIA APG：键盘、焦点与语义

- [GitHub](https://github.com/w3c/aria-practices)
- [模式目录](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)
- [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
- [Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)
- [Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)
- [Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)

## 浏览器接口：输入法、滚动与截断

- [KeyboardEvent.isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing)
- [已弃用的 keyCode](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/keyCode)
- [元素滚动事件](https://developer.mozilla.org/en-US/docs/Web/API/Element/scroll_event)
- [text-overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-overflow)

API 文档用于核对机制。输入法保护时间、跟随距离、分栏比例和收起阈值来自本产品体验约定，按目标环境验证，不作为浏览器或无障碍标准的固定数值。

## Carbon：表单与空状态补充

- [GitHub](https://github.com/carbon-design-system/carbon)
- [Forms](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms)
- [Empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states)

## 独立安装的 Skill

- [Impeccable](https://github.com/pbakaus/impeccable)：安装 `.agents/skills/impeccable`，来源提交 `5cb95eea9c96479f57afe0732a45470d30183326`，Skill 4.7.0，Engine 0.1.16，Apache-2.0。
- [UI Skills](https://github.com/ibelick/ui-skills)：仅安装 `fixing-accessibility` 和 `fixing-motion-performance`，来源提交 `55363c305097d4c84487bd5f323d29b3f067bf72`，MIT。

独立技能保留许可文件。该次安装未启用 Impeccable 自动检测 hook，也未给现有站点增加运行依赖。固定来源便于复现；后续更新按实际需要进行。

## 技能写作与验证（0.2 增补）

- [Anthropic Skills](https://github.com/anthropics/skills)：`frontend-design`（上游提交 `dbd4588f9e1033efb41dad4bef2f7947c8993d44`，本地安装时补充了项目适配与授权边界）与 `skill-creator` 的渐进披露、按需加载与迭代评测方法。
- [obra/superpowers](https://github.com/obra/superpowers)：`verification-before-completion` 模式——没有新鲜证据不宣称完成；本版的交付门禁与交付说明据此改写。
- 本地改造（2026-10-28，v0.2.0）：新增交付门禁、场景矩阵、适配层契约、反模式库与评测用例；第三方内容保持原链接与许可，不复制其完整文本。

## 通用质量门禁（0.3 增补）

- [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills)：基于 Lighthouse 与 Core Web Vitals 的 Agent Skills；本版只取阈值与执行方法，不整体引入其文本，避免与现有规则重复。
- [Vercel Web Interface Guidelines agent command](https://vercel.com/changelog/web-interface-guidelines-now-available-as-an-agent-command)：键盘、焦点、表单、媒体与页面基础的通用细则；本版抽取少量条目进入交付门禁清单 D 组。

## 本地修正（0.4.1）

2026-10-28 按本次评审结果修正：有限演示 adapter 及行为回归、四类验收结果、按页面能力和任务规模选择门禁、全局技能维护边界。保留新增模块，不将项目级经验自动写回全局规则。此修正不新增外部依赖或服务。

## 全网前端 Skill 与规范吸收（0.5.0-v2 增补，2026-12-04）

- **Element Plus（Vue 3 组件与 CSS 变量体系）**：[element-plus.org](https://element-plus.org/) — 组件选型映射、官方 `--el-*` CSS 变量覆盖、暗色模式（`html.dark`）与 `unplugin-vue-components` 按需加载规范。
- **Vue Flow & SVG 电流脉冲路径**：[vueflow.dev](https://vueflow.dev/) — Custom Edge（`getSmoothStepPath` / `getBezierPath`）与原生 SVG `pathLength="100"` + `stroke-dasharray` / `stroke-dashoffset` 电流图最小实现模式。
- **ui-ux-pro-max**：[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — 吸收行业适配视觉语法、反 AI 模板化（禁紫粉渐变/低对比灰字/Emoji 冒充图标/纯 placeholder 替代 label）与交付前分层自检思路。
- **taste-skill（design-taste-frontend）**：[leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) — 吸收动工前显式声明密度档位与 1 句设计定调的轻量约束，避免凭感觉漂移。
- **emil-design-eng**：[emilkowalski/skills](https://github.com/emilkowalski/skills) — 吸收浮层微动效不从 `scale(0)` 起步（从 `0.95–0.97` 起步）、高频操作零延迟响应与精准过渡时长直觉。
- **antfu/skills**：[antfu/skills](https://github.com/antfu/skills) — 吸收紧贴 Vue 3 Composition API / TypeScript 官方真实 API、杜绝幻觉 props 与偏离框架习惯的工程纪律。
- **企业 SaaS 信息密度与导航深度最佳实践**：吸收 60-30-10 运营工作台重心、首屏认知预算（3–5 KPI / 5–8 默认列）、最大路由跳入深度 ≤ 3 层（L1→L2→L3）与 1–2 次点击直达原则。


## 项目设计来源、真实页面与版本评测（0.6.0 增补）

- [Impeccable 项目设计上下文](https://github.com/pbakaus/impeccable#how-it-works) 与 [Google DESIGN.md](https://github.com/google-labs-code/design.md#the-specification)。参考持续复用项目设计来源的方式。
- [Cloudscape 分栏对照演示](https://cloudscape.design/examples/react/split-panel-comparison.html)。通过同屏对照减少反复切换。
- [Neo Mirai 实装记录](https://impeccable.style/cases/neo-mirai/)。参考设计图、浏览器修正与复验流程。
- [GitHub Actions 运行图](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-the-visualization-graph) 与 [W3C 动效控制](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)。参考执行实例状态及持续动效控制。
- [OpenAI 技能评测](https://developers.openai.com/blog/eval-skills) 与 [Impeccable 同题样例](https://impeccable.style/gallery/)。参考同输入验证技能改变后的实际产出。

## 已有页面的视觉审查（0.6.1 增补）

- [Unslop 技能源码](https://github.com/heydamir/unslop/blob/main/skills/unslop/SKILL.md) 与 [问题索引](https://github.com/heydamir/unslop/blob/main/skills/unslop/references/signs.md)。作者 Damir Sokolovsky，CC BY 4.0。参考实际画面定位问题、按严重程度打磨、从产品中提炼视觉重心的做法，并按本技能的项目规范优先级改写。
