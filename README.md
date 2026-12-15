<p align="center">
  <img src="output/bonsai-view.svg" width="320" alt="由我的提交记录长出来的像素盆栽">
</p>

## PHLIH

**Agent infrastructure, end to end.**

在 AI agent 框架的上游修边界问题：流式、会话恢复、限流。上面这棵树是 [git-bonsai](https://github.com/egorthinks/git-bonsai) 用我的提交记录长出来的 —— 同一个账号永远长出同一棵，多提交一天它就多长一截。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=ts%2Cvue%2Cgo%2Cpy%2Cnodejs%2Cpostgres%2Cdocker&theme=dark">
  <img src="https://skillicons.dev/icons?i=ts%2Cvue%2Cgo%2Cpy%2Cnodejs%2Cpostgres%2Cdocker&theme=light" alt="TypeScript, Vue, Go, Python, Node.js, PostgreSQL, Docker" width="320">
</picture>

<br>

<!-- upstream:start -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/upstream-dark.svg?v=2">
  <img src="assets/upstream-light.svg?v=2" alt="已合并的上游贡献：22 条 PR，覆盖 11 个项目" width="100%">
</picture>

<br>

<details>
<summary><b>22 条已合并 PR 明细</b>（11 个项目 · 另有 27 条 open PR）</summary>

<br>

| 项目 | PR | ★ | 最新一条（合并于） |
| --- | --- | --- | --- |
| [MervinPraison/PraisonAI](https://github.com/MervinPraison/PraisonAI) | 4 | 10k | [#7074](https://github.com/MervinPraison/PraisonAI/pull/7074) · 2026-12-07 · fix(bots): add a per-conversation chain budget to the bot loop guard |
| [mozilla-ai/any-llm](https://github.com/mozilla-ai/any-llm) | 4 | 2k | [#1764](https://github.com/mozilla-ai/any-llm/pull/1764) · 2026-12-14 · feat(gemini): return the web sources behind a grounded answer |
| [TanStack/ai](https://github.com/TanStack/ai) | 4 | 3k | [#2468](https://github.com/TanStack/ai/pull/2468) · 2026-12-14 · fix(ai-client): ignore a superseded stream's chunks after reload |
| [agegr/pi-web](https://github.com/agegr/pi-web) | 2 | 9k | [#2080](https://github.com/agegr/pi-web/pull/2080) · 2026-12-14 · fix(sessions): do not send through a wrapper the CLI has moved past |
| [bytedance/deer-flow](https://github.com/bytedance/deer-flow) | 2 | 86k | [#9215](https://github.com/bytedance/deer-flow/pull/9215) · 2026-12-13 · fix(data-analysis): do not read Hive partitions from an explicit CS… |
| [CherryHQ/cherry-studio](https://github.com/CherryHQ/cherry-studio) | 1 | 54k | [#26668](https://github.com/CherryHQ/cherry-studio/pull/26668) · 2026-12-14 · fix(agent): tell the user why /compact was refused |
| [deepset-ai/haystack](https://github.com/deepset-ai/haystack) | 1 | 27k | [#14121](https://github.com/deepset-ai/haystack/pull/14121) · 2026-12-11 · fix: keep a list input that is both connected and given in data whe… |
| [kortix-ai/CompanyOS](https://github.com/kortix-ai/CompanyOS) | 1 | 21k | [#14049](https://github.com/kortix-ai/CompanyOS/pull/14049) · 2026-12-14 · fix(starter): default the website-building image model to gpt-image… |
| [ovis-sh/ovis](https://github.com/ovis-sh/ovis) | 1 | 2k | [#5276](https://github.com/ovis-sh/ovis/pull/5276) · 2026-12-05 · fix(server): keep a moved pane's browser grant when the roster arri… |
| [strands-agents/harness-sdk](https://github.com/strands-agents/harness-sdk) | 1 | 9k | [#6723](https://github.com/strands-agents/harness-sdk/pull/6723) · 2026-12-07 · fix(harness): accept a read config object in builtinTools |
| [ThinkInAIXYZ/deepchat](https://github.com/ThinkInAIXYZ/deepchat) | 1 | 6k | [#2675](https://github.com/ThinkInAIXYZ/deepchat/pull/2675) · 2026-12-13 · fix(provider): omit temperature for the Kimi K3.1 family |

</details>
<!-- upstream:end -->

## 我修的那一类问题

都是同一种形状的 bug：状态在边界上被丢掉，或者被算错。

- **流式边界** — chunk 复用同一个 id、半截的工具参数、解码后才发现的缺字段
- **会话恢复** — resume 之后丢掉的输入、共享视图、guardrail 重试里的工具轮次
- **预算与限流** — 单条请求单独计数、每个会话一条链式预算
- **工具契约** — schema 先校验再执行、strict mode 对动态 key 失效、config 解析接受对象

<sub>树每天重长一次，上游数据每周刷新。</sub>
