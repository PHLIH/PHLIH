<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg?v=3">
  <img src="assets/banner-light.svg?v=3" alt="PHLIH — Agent infrastructure, end to end" width="100%">
</picture>

> 在 AI agent 框架的上游修边界问题：流式、会话恢复、限流。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=ts,vue,go,py,nodejs,postgres,docker&theme=dark">
  <img src="https://skillicons.dev/icons?i=ts,vue,go,py,nodejs,postgres,docker&theme=light" alt="TypeScript, Vue, Go, Python, Node.js, PostgreSQL, Docker" width="360">
</picture>

<!-- upstream:start -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/upstream-dark.svg?v=2">
  <img src="assets/upstream-light.svg?v=2" alt="已合并的上游贡献：11 条 PR，覆盖 7 个项目" width="100%">
</picture>

<br>

<details>
<summary><b>11 条已合并 PR 明细</b>（7 个项目 · 另有 20 条 open PR）</summary>

<br>

| 项目 | PR | ★ | 最新一条（合并于） |
| --- | --- | --- | --- |
| [MervinPraison/PraisonAI](https://github.com/MervinPraison/PraisonAI) | 4 | 10k | [#7074](https://github.com/MervinPraison/PraisonAI/pull/7074) · 2026-12-07 · fix(bots): add a per-conversation chain budget to the bot loop guard |
| [TanStack/ai](https://github.com/TanStack/ai) | 2 | 3k | [#2342](https://github.com/TanStack/ai/pull/2342) · 2026-12-09 · feat(openai-base): keep strict mode for string-keyed records |
| [bytedance/deer-flow](https://github.com/bytedance/deer-flow) | 1 | 86k | [#9020](https://github.com/bytedance/deer-flow/pull/9020) · 2026-12-11 · fix(sandbox): keep the lead's shared skill view across a resume and… |
| [deepset-ai/haystack](https://github.com/deepset-ai/haystack) | 1 | 27k | [#14121](https://github.com/deepset-ai/haystack/pull/14121) · 2026-12-11 · fix: keep a list input that is both connected and given in data whe… |
| [mozilla-ai/any-llm](https://github.com/mozilla-ai/any-llm) | 1 | 2k | [#1734](https://github.com/mozilla-ai/any-llm/pull/1734) · 2026-12-08 · fix(ollama): reuse one id for every chunk of a stream |
| [ovis-sh/ovis](https://github.com/ovis-sh/ovis) | 1 | 2k | [#5276](https://github.com/ovis-sh/ovis/pull/5276) · 2026-12-05 · fix(server): keep a moved pane's browser grant when the roster arri… |
| [strands-agents/harness-sdk](https://github.com/strands-agents/harness-sdk) | 1 | 9k | [#6723](https://github.com/strands-agents/harness-sdk/pull/6723) · 2026-12-07 · fix(harness): accept a read config object in builtinTools |

</details>
<!-- upstream:end -->

## 我修的那一类问题

都是同一种形状的 bug：状态在边界上被丢掉，或者被算错。

- **流式边界** — chunk 复用同一个 id、半截的工具参数、解码后才发现的缺字段
- **会话恢复** — resume 之后丢掉的输入、共享视图、guardrail 重试里的工具轮次
- **预算与限流** — 单条请求单独计数、每个会话一条链式预算
- **工具契约** — schema 先校验再执行、strict mode 对动态 key 失效、config 解析接受对象

<sub>上游数据由 <a href="https://github.com/PHLIH/PHLIH/actions">GitHub Actions</a> 每周从 GitHub API 重新拉取，只统计公开仓库中已合并的 PR。</sub>
