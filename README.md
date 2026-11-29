# codex-skills

给 Codex、Claude Code 等 AI 助手用的 Agent Skill 仓库（SKILL.md 格式）。每个 skill 是一个目录，复制到你的 skills 目录即可使用。

## Skill 清单

| Skill | 一句话作用 | 什么时候用 |
|---|---|---|
| [general-work-rules](skills/general-work-rules/SKILL.md) | 通用工作规范：提问先改写补点、按待决点分级确认，复杂分析过九维检查，交付带自检留痕 | 对助手说「按规范」或「九维分析」时 |
| [context-cleanup](skills/context-cleanup/SKILL.md) | 现行上下文治理：只读诊断 AI 常读文档里的过时、重复、冲突信息，出决断清单，批准后最小清理并归档验哈希 | 文档越积越乱、AI 开始引用旧结论时 |

## general-work-rules（通用工作规范）

处理提问与复杂交付的通用思维层：

- 提问处理：改写提取真实问题、补齐关键待决点、按是否实质影响结果分级确认；
- 思维原则与九维分析框架；
- 确认与自主执行的边界；
- 表达与知识迁移；
- 执行自检与留痕。

触发词：「按规范」「九维分析」，或点名《通用工作规范》。

## context-cleanup（现行上下文治理）

治理 AI 长期读取的现行文档：先只读诊断（从事实性、时效性、必要性、唯一性、职责性五维核查过时、重复、冲突与职责错位），提交精简决断清单；经逐项批准后才执行最小清理，历史移入归档区、登记索引并哈希验证。业务口径、现行规则和已定版决断属于保护对象，只报告、不动手。

## 安装

把需要的 skill 目录复制到：

- 用户级（所有项目可用）：`~/.agents/skills/<skill 名>/`
- 项目级：`<项目>/.agents/skills/<skill 名>/`

或用 skills.sh 的安装器：

```bash
npx skills add BinYuanc/codex-skills
```
