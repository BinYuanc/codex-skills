# spec 技能安装提示词

把下面整段发给你的 AI 编程工具（Claude Code / Codex / Qoder / Cursor / Gemini CLI 等），并填上 spec.zip 的路径。

---

请帮我安装 spec 技能和它配合使用的技能。spec.zip 路径：<填写 spec.zip 的绝对路径>

1. 确认本机有 Node.js（能运行 `npx`）、Git 和 Python 3；缺哪个先告诉我，不要自行安装系统软件。
2. 安装 spec：把 spec.zip 解压出的 `spec/` 目录复制到 `~/.agents/skills/spec`（Windows 为 `%USERPROFILE%\.agents\skills\spec`）。已存在同名目录时先问我覆盖还是跳过。然后为我已安装的每个 AI 工具建立链接（macOS/Linux 用软链接，Windows 用 `mklink /J`）：Claude Code `~/.claude/skills/spec`、Codex `~/.codex/skills/spec`、Qoder CN `~/.qoder-cn/skills/spec`、Gemini CLI `~/.gemini/skills/spec`；工具没装就跳过。运行 `python3 ~/.agents/skills/spec/scripts/check.py --help`（Windows 用 `py -3`）确认能输出帮助。
3. 安装 Matt Pocock 全套技能（含 spec 用到的 wayfinder、grill-me、grilling、grill-with-docs、domain-modeling、prototype、codebase-design、implement、tdd、code-review、diagnosing-bugs）：
   `npx skills add mattpocock/skills --skill '*' -g`
   安装过程中让我选择要装到哪些 AI 工具。装完后在工具里运行一次 `/setup-matt-pocock-skills`，按提示配置任务记录方式（不配置也能用，默认存本地文件）。
4. 安装 frontend-design（Anthropic 官方）：
   `npx skills add anthropics/skills --skill frontend-design -g`
5. 安装 browser-harness（真实浏览器验收，可选，先问我要不要装）：
   `npx skills add browser-use/browser-harness --skill browser-harness -g`
   它还需要单独安装命令行工具，按 https://github.com/browser-use/browser-harness/blob/main/install.md 操作。
   装好后开启「自进化」（让它记住每个网站的操作经验，下次先读再做）：
   - 设置永久环境变量 `BH_DOMAIN_SKILLS=1`：macOS/Linux 在 `~/.zshrc` 或 `~/.bashrc` 追加 `export BH_DOMAIN_SKILLS=1`；Windows 运行 `setx BH_DOMAIN_SKILLS 1`。设置后重开终端和 AI 工具，运行 `echo $BH_DOMAIN_SKILLS`（Windows 新开 PowerShell 运行 `$env:BH_DOMAIN_SKILLS`）应输出 1。
   - 在我各 AI 工具的全局指令文件（Claude Code `~/.claude/CLAUDE.md`、Codex `~/.codex/AGENTS.md`、Qoder CN `~/.qoder-cn/AGENTS.md`、Gemini CLI `~/.gemini/GEMINI.md`，存在哪个改哪个，没有就新建）末尾追加这一条，已有同类内容就不重复加：
     「浏览器任务结束后，把本次摸索出的站点经验（登录方式、关键选择器、页面结构、踩过的坑）追加到 browser-harness 工作区的 `domain-skills/<域名第一段>/*.md`（如 app.example.com → `app/`），已有内容就更新不重复；不写入密码、token、密钥和个人数据。」
6. 完成后运行 `npx skills ls -g`，列出每个技能装到了哪些工具、跳过了什么、失败了什么。

---

## 说明

- spec：功能原型 → PRD → 技术方案（开发提示词），带编号核对脚本。用法：对 AI 说「用 spec 帮我做原型 / 写 PRD / 写技术方案」。
- 技术方案里写到的 `verify`（独立只读验收）不是公开技能，没有也不影响；执行时另开一个只读会话按技术方案的验收步骤检查即可。
- 以后更新第三方技能：`npx skills update -g`。
