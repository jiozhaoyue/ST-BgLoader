<!-- TRELLIS:START -->
# mini-trellis

This project uses mini-trellis as a memory layer. Working knowledge lives under `.trellis/`:

- `.trellis/spec/` — durable contracts (short markdown; read `index.md` first)
- `.trellis/research/` — topic inbox (`<topic>.md`; `README.md` is not a topic)
- `.trellis/workspace/` — per-developer journals

Record a session with `/mini-trellis:remember` (Claude/OpenCode), `/mini-trellis-remember` (Pi), or `$mini-trellis-remember` (Codex). When earlier decisions or relevant project rules are needed, use `mini-trellis mem recall "<topic or path>"`; expand evidence with `mini-trellis mem read "<ref>"`. No search is required for unrelated work. Promote lasting boundaries into spec with `mini-trellis-update-spec`.

Record only confirmed decisions, reusable research findings, or the session/compact handoff. Skip ordinary turns and unconfirmed guesses. New installs write notes without an automatic git commit; use `mini-trellis doctor` to check host wiring and `mini-trellis refresh --dry-run` before refreshing assets.

Keep confirmed rules short and faithful. Unconfirmed scope, exceptions, and implementation choices stay open or are labeled as inference, not added to the contract.

For a confirmed update, follow this short order: read the existing topic; edit that file; read it back and check the new rule, limits, and negations; run `python3 ./.trellis/scripts/add_session.py --title "..." --summary "..." --topic <actual-topic-path>`; read the journal and check its topic link. Journal-only success is not topic success; report partial writes accurately. New notes follow the requested or discussion language; updates preserve the document language.

When recall excerpts already answer the question with source and qualifiers, cite them and stop. Expand only missing context; do not repeat a lookup or fall back to dialogue-only `search` merely to reconfirm sufficient evidence.

mini-trellis does not create or drive tasks.

Managed by mini-trellis. Edits outside this block are preserved.
<!-- TRELLIS:END -->

## 项目覆盖
- G-18 豁免：本项目以边框表达层级，全样式零 box-shadow（2026-09-26 裁定，2026-11-19 问答重申维持）。
- 接管形态为增强式内嵌：原生抽屉内容保留可见可用，插件面板挂载其后（2026-11-19 问答定案）。
- 样式单一书写点：组件 CSS 只引 --st-bg-* 语义变量，--SmartTheme* 仅限 src/ui/styles/00-tokens.css。
- 面板弹窗统一走 HostBridge 弹窗适配器，业务层禁用原生 alert/confirm/prompt。

# Global Interaction Rules

- **始终使用交互式问答工具**：遇到任何需要用户澄清、决策、选择或反馈的问题，必须且仅能调用 `ask_question` 工具。
- **每次问多个问题**：调用 `ask_question` 时，必须批量提出多个关键问题（至少 2 个以上），一次性收集决策信息，提升对齐效率。
- **不得输出问题在正文**：在聊天正文/Markdown 回复中严禁出现询问用户的提问内容，所有问题统一放入 `ask_question` 交互面板中。
- **不得主动中止**：严格保持工作连续性，不得主动终止流程或放弃交互。
- **始终向远程仓库提交推送**：完成功能开发、Bug 修复或 Session 结束时，必须执行 git commit 并立即执行 git push origin master 推送至 GitHub 仓库 (jiozhaoyue/ST-BgLoader)，保证云端始终具备最新代码。
