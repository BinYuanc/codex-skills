# frontend-craft

基于 `frontend-craft`（v0.4.3）创建的增强副本，吸收全网主流前端设计/工程 Skill 优点，面向 **Vue 3 + Element Plus** 企业级与通用产品前端开发。

- 版本：0.5.0-v2（2026-12-04）
- 安装位置：`~/.codex/skills/frontend-craft`
- 调用：`使用 $frontend-craft，……`
- 核心增强：
  1. **组件选型锁定 Element Plus**：默认从 Element Plus 选型，规范 `--el-*` Token 定制、按需加载与禁 `:deep()`/`!important` 补丁。
  2. **流程图统一制作为电流图**：原生 SVG（`pathLength="100"`）或 Vue Flow 电流脉冲连线，支持状态熔断与 `prefers-reduced-motion` 降级。
  3. **排版信息密度与跳入深度约束**：明确三档密度、60-30-10 布局重心、首屏认知上限、路由跳入深度 ≤ 3 层与 1–2 次点击直达。
  4. **工程红线与反 AI 模板化**：动工前明确边界、最小实现最优效果、严禁样式/逻辑打补丁，融合两段式轻量规划与 Anti-Slop 规则。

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
│   ├── electric-flow-diagrams.md           [新增] 流程图电流图视觉、状态语义与最小实现规范
│   ├── layout-density-navigation.md        [新增] 一页信息密度、≤3 层跳入深度与反 AI 模板化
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
