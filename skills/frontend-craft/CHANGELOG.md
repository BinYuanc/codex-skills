# CHANGELOG

## 0.6.1 — 2026-12-04

- 吸收 Unslop 的视觉审查与分级打磨方法。按位置、现象、影响和最小修法记录发现，再按影响决定修改范围。
- 由业务内容形成视觉重心，根据项目规范取值；补同条件复验和存量页面评测用例。

## 0.6.0 — 2026-12-04

- 项目设计来源可追溯，明确规范、参考与可复用组件的用途。
- 布局、导航和密度按任务选择；新增首屏核心对象的正向规则。
- 静态流程定义与实际执行状态采用相应表达，补并行分支和动画静止验收。
- 参考驱动的较大改动增加同条件画面对照及操作复核；补同题版本评测。

## 0.5.0-v2 — 2026-12-04

安装时沿用 `frontend-craft` 技能名与「高质感前端制作」显示名。

基于 `frontend-craft` 0.4.3 创建独立增强副本 `frontend-craft-v2`（原版完全保留未改），吸收全网主流前端 Skill 与企业级排版规范：

- **工程红线**：在 `SKILL.md` 顶部确立“明确边界、最小实现、最优效果、不打补丁”四项纪律，严禁 `!important`、`z-index: 99999`、滥用 `:deep()` 与 `setTimeout` 竞态补丁。
- **Element Plus 默认选型**：新增 `references/element-plus.md`，建立完整业务意图 → Element Plus 组件映射表、`--el-*` CSS 变量覆盖、暗色模式与按需加载规范。
- **流程图电流图规范**：新增 `references/electric-flow-diagrams.md`，规定流程图/编排链路/审批流统一制作为电流图（底层静轨 + 上层脉冲 + 状态熔断），优先原生 SVG `pathLength="100"` 最小实现，按需升级 Vue Flow Custom Edge，补齐 `prefers-reduced-motion` 与性能红线。
- **排版信息密度与跳入深度**：新增 `references/layout-density-navigation.md`，明确三档密度、60-30-10 运营重心、首屏认知上限（1 主焦点 / 3–5 KPI / 5–8 默认列）、路由跳入最大深度 ≤ 3 层与 1–2 次点击直达，并融合两段式轻量规划、反 AI 模板化（Anti-Slop）与减法自检。
- **微动效与门禁同步**：吸收 `emil-design-eng`（浮层从 `scale(0.95–0.97)` 起步不从 `0` 放大）；反模式库新增 AP-16～AP-19；交付清单新增 A4、A5、B8；`references/sources.md` 补充全网参考来源。

## 0.4.3 — 2026-10-28

- 清单 D8 补充按范围进行的读屏抽查；G2 明确是自动扫描，完整验收按质量门禁结合人工检查。
- 更正 0.4.2 的评审快照描述。被评审源码快照保留在本项目 `work/frontend-craft-review-2026-10-28/frontend-craft/`，逐文件哈希见 `work/frontend-craft-v0.4.0-before-fix.sha256.json`；原评审正文已从发布目录移除。
- 0.4.2 发布包 SHA-256：`003f2644c0cef540e27b06fffab62fa66d34163b23f30b5ba1af7b997015da3a`；其包快照保留在本项目 `work/frontend-craft-v0.4.2-before-v0.4.3.zip`。0.4.3 本身的 ZIP 指纹在包外 `.sha256` 文件记录。

## 0.4.2 — 2026-10-28

- 可访问性验收明确要求自动扫描与本轮相关的人工键盘、焦点、读屏抽查分别有结论；人工项未执行时不得宣称整体验收通过。
- 发布目录保留一份 Skill 源码和一个版本化 ZIP，从发布目录移除重复包、评审副本和重复说明；评审源码快照保留在本项目 work 目录。原有模块与 mock 测试不变。
- 审计定位：被评审的 0.4.0 ZIP SHA-256 为 `d9033f49170360925896575861af19cc425d22071c795c5d48bacf8041618253`，既有快照位于本项目 `work/frontend-craft-v0.4.0-before-fix.zip`；0.4.1 发布包 SHA-256 为 `a0d3e22b4bcc5027aa7872e52ca53a173f2d20fd112d579819efcad6787d21bc`。

## 0.4.1 — 2026-10-28

保留 0.4.0 新增的全部模块，完成四项问题修复及配套验证：

- 演示 adapter 补齐成功、失败、等待决定、取消确认、同任务新执行及最小消息/成果；增加按 executionId/afterSeq 过滤的订阅。默认两参数订阅明确为任务级回放，`demo:false` 明确报未配置，不再挂起。
- 验收结果统一为通过、未通过、未验证、不适用，分清已发现失败与尚未检查。
- 按局部修改、新页面/较大改动、发布/专项验收分级；场景按当前页面能力启用，不强制新增聊天、审批、手机或无关工具链。
- 普通任务记录本项目问题，只有包含技能维护或已有明确维护授权时才改全局反模式、类型表与评测资源。
- 新增 `evals/mock-adapter.test.mjs` 行为回归；保留原评测 Prompt，按变更选择执行。

兼容性：Skill 名称与调用方式保留；示例字段为参考，不强制项目迁移。adapter 默认仍为演示，新配置显式拒绝伪真实模式；真实服务需提供独立实现并验证语义。

## 0.4.0 — 2026-10-28

修正领域定位：主领域是「企业 Agent 前端」，不绑定数字员工这一种形态。

- 新增 `references/agent-frontend-types.md`：类型清单（数字员工工作台、垂直业务 Agent（法务/招聘/客服/财务/数据分析）、知识问答、任务/会话、运营后台、审批审计面）与每类重点参考、验收重点、登记规则。
- `SKILL.md`：定位改为"企业 Agent 前端（不绑定垂直行业/产品形态）"；门禁与参考表指向类型清单。
- `assets/scenario-matrix.md`：必达场景适用于全部企业 Agent 前端类型，不再以数字员工为默认。
- 后续新增法务、招聘等垂直前端时，只在类型表补一行与差异，不新增 Skill。

## 0.3.0 — 2026-10-28

新增通用质量门禁（按范围裁剪，不是所有任务都跑），并明确本 Skill 不绑定单一产品形态：

- `references/quality-gates.md`：Lighthouse / Core Web Vitals / axe / 体积的阈值、运行方式，以及无浏览器工具链时的诚实处理。
- `checklists/delivery.md`：D 组补充图片媒体、表单语义、页面基础；新增 G 组量化门禁（条件项）。
- `SKILL.md`：明确主场景是企业 Agent / 数字员工前端，同时保持对通用前端的适用性；交付门禁加入量化门禁条件项。
- `references/sources.md`：补充 addyosmani/web-quality-skills 与 Vercel Web Interface Guidelines。
- `references/anti-patterns.md`、`assets/scenario-matrix.md`：注明条目为通用模式，产品特定内容按项目替换。

## 0.2.0 — 2026-10-28

在 0.1（Codex 整合版）基础上增量改造，保留原有全部决策规则。

新增：

- `checklists/delivery.md`：交付前门禁清单，要求逐项填证据。
- `assets/scenario-matrix.md`：企业 Agent / 工作台原型的必达场景矩阵。
- `assets/delivery-report.md`：交付说明模板（已实现 / 已验证 / 演示 / 未接入）。
- `assets/mock-adapter.js`：Task / Message / Execution / Artifact 适配层契约。
- `references/anti-patterns.md`：反模式库，首版收录 15 条（含同频初版暴露的问题）。
- `evals/prompts.md`：4 个评测用例与通过标准。
- `README.md`、`CHANGELOG.md`：版本与使用说明。

修改：

- `SKILL.md`：新增门禁章节、场景矩阵与 adapter 引用，交付章节改为强制证据流程，补充反模式回填规则。
- `references/sources.md`：补充 Anthropic Skills（frontend-design / skill-creator）、obra/superpowers 等参考来源。
- `agents/openai.yaml`：描述中补充"验收门禁"。

兼容性：原有引用文件（overlays / forms / data-lists / async-states / editing-navigation / enterprise-agent / split-panes / sources）保留，不改变调用方式。

## 0.1.0 — 2026-10-23

- Codex 整合初版：`SKILL.md` + 7 个交互参考 + 项目简报 + 来源索引 + `agents/openai.yaml`。
- 依据 Ant Design、Cloudscape、WAI-ARIA APG、Carbon 与本地安装的 impeccable / ui-skills 整理。
