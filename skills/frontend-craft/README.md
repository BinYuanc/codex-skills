# frontend-craft

基于 `frontend-craft`（v0.4.3）创建的增强副本，吸收全网主流前端设计/工程 Skill 优点，面向 **Vue 3 + Element Plus** 企业级与通用产品前端开发。

- 版本：0.6.1（2026-12-04）
- 安装位置：`~/.codex/skills/frontend-craft`
- 调用：`使用 $frontend-craft，……`
- 核心增强：
  1. **组件选型锁定 Element Plus**：默认从 Element Plus 选型，规范 `--el-*` Token 定制、按需加载与禁 `:deep()`/`!important` 补丁。
  2. **流程定义与运行图**：静态拓扑表达依赖，运行图按实际执行状态呈现，按需使用电流动效。
  3. **用户任务驱动的布局**：按真实任务决定核心对象、密度、导航载体与恢复方式。
  4. **可追溯的设计与验收**：按项目规范取值，参考驱动的页面对照实际画面，并走查关键操作及恢复路径。
  5. **已有页面的视觉打磨**：对实装逐项定位问题，按用户影响选择最小修改，再同条件复验。

## 结构

```
frontend-craft/
├── SKILL.md                                主入口：工程红线、选型、密度与深度、电流图、视觉与门禁
├── checklists/delivery.md                  按范围选择的交付清单（四类结果）
├── assets/
│   ├── project-brief.md                    项目简报模板
│   ├── scenario-matrix.md                  企业 Agent 按页面能力选择的场景
│   ├── delivery-report.md                  交付说明模板
│   └── mock-adapter.js                     有限可运行演示 adapter，非强制协议
├── references/
│   ├── element-plus.md                     [新增] Element Plus 组件选型、Token 与无补丁工程规范
│   ├── electric-flow-diagrams.md            流程定义、执行状态与电流动效
│   ├── layout-density-navigation.md        任务布局、导航载体与视觉定调
│   ├── overlays.md                         弹层与反馈选型
│   ├── forms.md                            表单与选择
│   ├── data-lists.md                       列表、表格与批量操作
│   ├── async-states.md                     加载、空状态、错误与恢复
│   ├── editing-navigation.md               编辑、草稿、未保存变更与导航
│   ├── enterprise-agent.md                 企业 Agent 交互与验收场景
│   ├── agent-frontend-types.md             企业 Agent 前端类型与垂直差异
│   ├── split-panes.md                      聊天与成果双栏
│   ├── anti-patterns.md                    反模式库（含 AP-16~AP-19 工程补丁/密度/组件/流程图反模式）
│   ├── quality-gates.md                    性能 / 可访问性 / 体积量化门禁（条件项）
│   └── sources.md                          参考来源与组合方式
├── evals/prompts.md                        按改动选择的评测用例
├── evals/mock-adapter.test.mjs             演示 adapter 行为回归
├── agents/openai.yaml                      界面描述与默认 prompt
└── CHANGELOG.md
```

## 使用方式

1. 明确本轮任务边界（做什么 / 不做什么）、目标设备与参考界面；默认技术栈为 Vue 3 + Element Plus。
2. 按 `SKILL.md` 的“按任务读取交互参考”按需加载对应模块，不要一次读全部。
3. 新页面或较大调整先做 ≤8 行两段式规划（密度档位、核心色、ASCII 骨架、反模板自检），再以最小干净实现落地，不打补丁。
4. 按规模从 `checklists/delivery.md` 选检查项，如实区分通过、未通过、未验证与不适用。
