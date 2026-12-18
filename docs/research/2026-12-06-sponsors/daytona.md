# Daytona: sandboxes for AI-generated code (research for Grok Build Hackathon Vienna, 18 Dec 2026)

Researched 2026-12-06. Legend: [verified] = read on the official page or registry named in the link; [unverified] = secondary source, search snippet, or not confirmed.

## Key facts for the hackathon

- **Use the V2 SDK, not the docs quickstart.** The current PyPI `daytona` is 2.8.0 and npm `@daytona/sdk` latest is 2.8.0, but the docs quickstart still shows the v0 API (`daytona.v0`, `pip install "daytona[v0-sdk]>=2,<3"`). Build against `d.v2.*`. Sources: [PyPI JSON](https://pypi.org/pypi/daytona/json) [verified]; [npm registry](https://registry.npmjs.org/@daytona%2fsdk/latest) [verified]; [docs quickstart](https://www.daytona.io/docs/en/) [verified].
- **Public GitHub repo is archived.** `github.com/daytonaio/daytona` is archived, its README says it "will receive no further updates" as of June 2026, and its last release is v0.190.0 (2026-06-23). Active SDK/CLI development is in [github.com/daytona/clients](https://github.com/daytona/clients) (pushed 2026-12-05). [GitHub API + README](https://github.com/daytonaio/daytona) [verified]; [clients repo](https://github.com/daytona/clients) [verified].
- **Minimal V2 loop exists and is short.** `images.pull` → `create` → `exec` → `delete`, in Python and TypeScript. [PyPI README](https://pypi.org/project/daytona/) [verified]; [clients TS README](https://github.com/daytona/clients/tree/main/sdk-typescript) [verified].
- **Startup claim:** "spinning up in under 90ms" is Daytona's own marketing claim, not benchmarked by me. [Docs sandboxes page](https://www.daytona.io/docs/en/sandboxes) [verified as claim]; [GitHub README](https://github.com/daytonaio/daytona) [verified as claim].
- **Default sandbox is small:** 1 vCPU, 1 GiB RAM, 3 GiB disk; org max 4 vCPU / 8 GB / 10 GB. Plan for this in the demo. [Docs sandboxes page](https://www.daytona.io/docs/en/sandboxes) [verified]; [Docs limits page](https://www.daytona.io/docs/en/limits) [verified].
- **Credits:** Daytona Startup Grid offers $10K on acceptance, "pathway" to $50K; apply via form at daytona.io/startups. No Vienna or Grok-hackathon Daytona credit found. [Startup Grid page](https://www.daytona.io/dotfiles/supercharging-ai-startups-with-up-to-50k-in-credits) [verified]; [Daytona startups](https://daytona.io/startups) [unverified, not fetched]; [Daytona HackSprint listings](https://luma.com/kga3qtfc) [unverified, search snippet].
- **No official Grok/xAI + Daytona example found.** Official Claude and OpenAI guide indexes exist; the only Grok-adjacent example is a third-party TanStack sandbox app. [Claude guides index](https://www.daytona.io/docs/en/guides/claude) [verified]; [OpenAI guides index](https://www.daytona.io/docs/en/guides/openai) [verified]; [TanStack quick start](https://tanstack.com/ai/latest/docs/sandbox/quick-start) [unverified, search snippet].
- **Preview URLs are the best "show a running app" feature,** but the standard preview token is a sandbox-wide credential (treat as secret). Use signed URLs to share one port. [Docs preview page](https://www.daytona.io/docs/en/preview) [verified].
- **Computer use exists in the V2 SDK** (`computer_use` namespace, screenshots, mouse, keyboard, recording) but needs a desktop-capable image; otherwise `AddonUnavailableError`. [PyPI README](https://pypi.org/project/daytona/) [verified]; [Docs computer-use page](https://www.daytona.io/docs/en/computer-use) [verified].

## 1. What Daytona offers (late 2026)

Feature index from the docs home (sections only; I did not read each sub-page in full):
- **Sandboxes:** Linux, Windows, macOS, GPU sandbox types. [Docs index](https://www.daytona.io/docs) [verified]
- **Snapshots, warm pools, declarative builder, volumes, external storage, regions.** [Docs index](https://www.daytona.io/docs) [verified]
- **Agent tools:** file system, git operations, LSP, process and code execution, PTY, log streaming, MCP server, computer use, agent skills. [Docs index](https://www.daytona.io/docs) [verified]
- **Human tools:** web terminal, SSH, VNC, VPN, preview, custom preview proxy, playground. [Docs index](https://www.daytona.io/docs) [verified]
- **Security/ops:** secrets, audit logs, webhooks, network limits, OpenTelemetry. [Docs index](https://www.daytona.io/docs) [verified]
- **Snapshots:** capture running Linux sandbox including memory; `sandbox.create_snapshot(name)`. Sandboxes with volumes cannot pause or fork (409). [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Filesystem and Git, LSP:** listed in index only; method details not read. [Docs index](https://www.daytona.io/docs) [unverified]
- **Regions:** shared `us` and `eu` (no city or country stated), `earth` (GPU only), dedicated (contact sales), custom/BYOC. Pick per create with `region=`; list with `daytona region list` CLI. [Docs regions](https://www.daytona.io/docs/en/regions) [verified]; [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Data residency for `eu`:** not stated in docs. [Docs regions](https://www.daytona.io/docs/en/regions) [verified as absence]
- **Changelog:** latest entries are Nov 2026 (v0.231.0, Nov 7; per-call region for create on Oct 12; mouse/keyboard hold endpoints Oct 7). Last MCP entry: Jul 2, 2026. No pricing or startup-time entries. [Changelog](https://www.daytona.io/changelog) [verified]

## 2. SDKs

**Install (V2, from PyPI/npm):**
- Python: `pip install daytona` (3.10+; `daytona[v0-sdk]` adds the v0 namespace). [PyPI](https://pypi.org/project/daytona/) [verified]
- TypeScript: `npm install @daytona/sdk`. [npm](https://www.npmjs.com/package/@daytona/sdk) [verified]; npm `latest` tag = 2.8.0 [npm registry](https://registry.npmjs.org/@daytona%2fsdk/latest) [verified]

**Install (docs quickstart, v0, older):** `pip install "daytona[v0-sdk]>=2,<3"` and `npm install @daytona/sdk@2`. [Docs quickstart](https://www.daytona.io/docs/en/) [verified]

**Auth:** create key at https://app.daytona.io/dashboard/keys (V2 keys start `dtn_...`); set `DAYTONA_API_KEY`. [Docs quickstart](https://www.daytona.io/docs/en/) [verified]; [PyPI README](https://pypi.org/project/daytona/) [verified]

**Minimal V2 example (Python), verbatim:** [PyPI README](https://pypi.org/project/daytona/) [verified]
```python
from daytona import Daytona, DaytonaConfig

with Daytona(DaytonaConfig(api_key="dtn_...")) as d:
    d.v2.images.pull("python:3.12", name="py312")  # waits until ready
    sandbox = d.v2.create("py312", wait_seconds=60)
    # create() returns the handle even if its wait ended before the sandbox started
    if sandbox.state != "started":
        sandbox.wait()
    result = sandbox.exec("python -V")
    print(result.exit_code, result.output)
    d.v2.delete(sandbox)
```

**Minimal V2 example (TypeScript), verbatim:** [clients TS README](https://github.com/daytona/clients/tree/main/sdk-typescript) [verified]
```ts
import { Daytona } from '@daytona/sdk'

const daytona = new Daytona({ apiKey: 'dtn_...' })
await daytona.v2.images.pull('python:3.12', { name: 'py312' }) // waits until ready
const sandbox = await daytona.v2.create('py312', { waitSeconds: 60 })
if (sandbox.state !== 'started') await sandbox.wait()
const result = await sandbox.exec('python -V')
console.log(result.exitCode, result.output)
await daytona.v2.delete(sandbox)
```

**Async (Python):** `AsyncDaytona`, use `async with` and `await`; `asyncio.gather` for parallel sandboxes. [PyPI README](https://pypi.org/project/daytona/) [verified]
```python
async with AsyncDaytona(DaytonaConfig(api_key="dtn_...")) as d:
    sandboxes = await asyncio.gather(*(d.v2.create_from_snapshot("worker-snapshot") for _ in range(100)))
```
(Snippet shortened; original at PyPI README.) [verified]

**Gap:** the official docs SDK reference pages were not fetched in full, so the V2 `code_run` equivalent is only documented as `runCode()` / `interpreter.run()` in the clients README. [clients TS README](https://github.com/daytona/clients/tree/main/sdk-typescript) [unverified in detail]

**Cleanup rule:** `atexit` cleanup does not work (raises `ClientClosedError`); use try/finally. [PyPI README](https://pypi.org/project/daytona/) [verified]

**Docs-only v0 code (for reference, do not copy into V2):** `sandbox = daytona.v0.create()` and `sandbox.process.code_run('print("Hello World")')`. [Docs quickstart](https://www.daytona.io/docs/en/) [verified]

## 3. Integrations

- **MCP server (v0 CLI-based):** `brew install daytonaio/cli/daytona-v0`, `daytona-v0 login`, `daytona-v0 mcp init claude` (or `cursor`, `windsurf`), or `daytona-v0 mcp config` for other clients. Tool categories: sandbox management, file system, git, process/code execution, computer use, preview. Individual tool names not listed. [Docs MCP page](https://www.daytona.io/docs/en/mcp) [verified]
- **Changelog mentions "MCP computer-use tools" (v0.193.0, Jul 2, 2026).** [Changelog](https://www.daytona.io/changelog) [verified]
- **Anthropic guides:** Claude Code in a sandbox (CLI), Claude Agent SDK coding agent, two-agent system, Claude Managed Agents, data analysis, computer toolset on a sandbox desktop. Code not read; index only. [Claude guides index](https://www.daytona.io/docs/en/guides/claude) [verified as index]
- **OpenAI guides:** Codex SDK coding agent, OpenAI Agents SDK with sandboxes, text-to-SQL agent, Agents API sessions in Daytona, computer-use helpers on a Daytona desktop. Code not read. [OpenAI guides index](https://www.daytona.io/docs/en/guides/openai) [verified as index]
- **LangChain / LangGraph:** "Analyze Data With LangChain AI Agent" and "Plan-and-Execute Data Agent With LangGraph" guides (data analysis). [Guides index](https://www.daytona.io/docs/en/guides) [verified as index]
- **Other agent guides:** AG2, Google ADK, Pydantic AI, Vercel AI SDK (multi-language benchmark with matplotlib charts), Mastra, Goose, Kiro, Kimi CLI. [Guides index](https://www.daytona.io/docs/en/guides) [verified as index]
- **xAI / Grok:** no official Daytona guide found. xAI function-calling pattern (model returns tool call, your code executes, result returned) applies. [xAI function calling](https://docs.x.ai/developers/tools/function-calling) [unverified, search snippet]
- **Grok in a sandbox:** TanStack AI `sandbox-web` example pairs a Grok Build harness with Daytona; requires the `grok` CLI in the sandbox image. [TanStack quick start](https://tanstack.com/ai/latest/docs/sandbox/quick-start) [unverified, search snippet]
- **Composio Daytona toolkit** exposes Daytona actions to hosted agents. [Composio](https://composio.dev/toolkits/daytona/framework/grok-bot.md) [unverified, search snippet]

## 4. Pricing, credits, limits

**Billing model:** Billed on reserved vCPU, RAM, and disk while started. Stopped/paused = disk only. Archived (container only) = not billed. Deleted = not billed, snapshots still billed. [Docs billing](https://www.daytona.io/docs/en/billing) [verified]

**Free credits:** Wallet has free and paid credit balances; free credits consumed first; free credits not available for GPU sandboxes. Amount of free credit for a new account not stated. [Docs billing](https://www.daytona.io/docs/en/billing) [verified]

**Per-second or per-hour rates:** not on the billing page. [Docs billing](https://www.daytona.io/docs/en/billing) [verified as absence]; dashboard/pricing page not found. [unverified]

**Startup Grid:** $10K on acceptance, pathway to $50K; Partner Fast Track $25K via VC/accelerator; no deadline listed. [Startup Grid page](https://www.daytona.io/dotfiles/supercharging-ai-startups-with-up-to-50k-in-credits) [verified]

**Hackathon credits:** HackSprints award Daytona credits (about $100 per participant in some listings; $10K first place at Jan 2026 SF). None for a Vienna Grok event found. [Luma Jan 2026](https://luma.com/kga3qtfc) [unverified, search snippet]; [Luma Jul 2026](https://luma.com/event/evt-ewKUpmjJULVCqvC) [unverified, search snippet]

**Tiers (access by spend):** [Docs limits](https://www.daytona.io/docs/en/limits) [verified]
- Tier 1: email verified; 10 vCPU; RAM 10 GiB *or* 20 GiB (docs contradict each other); 30 GiB storage.
- Tier 2: card linked, $25 top-up; 100 vCPU / 200 GiB / 300 GiB.
- Tier 3: $500 top-up; 250 vCPU / 500 GiB / 2,000 GiB.
- Tier 4: $2,000 top-up every 30 days; 500 vCPU / 1,000 GiB / 5,000 GiB.

**Rate limits per minute (Tier 1):** general 10,000; sandbox creation 300; lifecycle 10,000. [Docs limits](https://www.daytona.io/docs/en/limits) [verified]

**Sandbox resource defaults and max:** default 1 vCPU / 1 GiB / 3 GiB; per-sandbox max 4 vCPU / 8 GiB / 10 GiB. [Docs sandboxes](https://www.daytona.io/docs/en/sandboxes) [verified]

**Concurrent sandbox count:** not fixed; depends on usage. [Docs limits](https://www.daytona.io/docs/en/limits) [verified as absence]

**Platform lifetime default (V2):** persistent Linux sandboxes are paused after 300 s by the platform lifetime timeout when no policy overrides it; not an idle timeout. [PyPI README](https://pypi.org/project/daytona/) [verified]

## 5. Demo-worthy patterns

- **Agent writes and runs code safely:** agent tool → `sandbox.exec(...)` → return stdout to LLM. Works with any LLM; Grok via xAI function calling. [Docs process execution](https://www.daytona.io/docs/en/process-code-execution) [verified]; [xAI function calling](https://docs.x.ai/developers/tools/function-calling) [unverified]
- **Parallel sandboxes:** `asyncio.gather` over N sandboxes from one snapshot (e.g., 100 in SDK example). [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Preview URL of a generated app:** `sandbox.get_preview_link(3000)` (Python) gives URL + token; share as signed URL. [Docs preview](https://www.daytona.io/docs/en/preview) [verified]
- **Computer-use agent:** start desktop, drive with mouse/keyboard, screenshot. [Docs computer-use](https://www.daytona.io/docs/en/computer-use) [verified]
- **Data analysis with charts:** matplotlib in sandbox, output file as preview or download. [Guides index (Vercel AI SDK benchmark)](https://www.daytona.io/docs/en/guides) [verified as index]
- **Untrusted code isolation demo:** create sandbox with network blocked: `network_policy` with `block_all` on Linux/macOS create. [PyPI README](https://pypi.org/project/daytona/) [verified]

## 6. Gotchas

- **Two SDK generations.** Docs quickstart = v0 (`daytona.v0`), latest SDK = v2 (`d.v2`). Mixing them breaks imports. [Docs quickstart](https://www.daytona.io/docs/en/) [verified]; [PyPI README](https://pypi.org/project/daytona/) [verified]
- **SDK 2.x rejects `api_url`/`server_url`** on the docs v0 path; custom URL needs 0.x. For V2, use `DAYTONA_V2_API_URL`. [Docs Python SDK](https://www.daytona.io/docs/en/python-sdk) [verified]; [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Default exec timeout is 10 seconds** (v0 docs); set `timeout=` explicitly for long runs. [Docs process execution](https://www.daytona.io/docs/en/process-code-execution) [verified]
- **Auto-stop (v0 docs):** default 15 min idle, `auto_stop_interval`; auto-archive after 7 days stopped; auto-delete off by default. [Docs sandboxes](https://www.daytona.io/docs/en/sandboxes) [verified, v0 docs]. V2 uses `lifecycle_policy`; check defaults in dashboard. [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Wake-on-request:** stopped/paused sandboxes can be woken by toolbox requests, waits up to ~60 s, returns 503 `SANDBOX_WAKING`; retry manually. [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Rate limits:** SDK never auto-retries; `RateLimitError` carries `request_id` and `retry_after_ms`. [PyPI README](https://pypi.org/project/daytona/) [verified]
- **API key scopes:** V2 operations need scopes such as `write:sandboxes`, `write:images`, `write:snapshots`. Create the key with those. [PyPI README](https://pypi.org/project/daytona/) [verified]
- **Preview token = sandbox credential.** It also authenticates the web terminal, toolbox, and screen recordings. Standard tokens rotate on stop/start. [Docs preview](https://www.daytona.io/docs/en/preview) [verified]
- **Preview warning page** on first browser visit; skip with `X-Daytona-Skip-Preview-Warning: true`, Tier 3+, or custom proxy. [Docs preview](https://www.daytona.io/docs/en/preview) [verified]
- **Computer use needs desktop-capable image;** custom images need VNC/desktop packages. [Docs computer-use](https://www.daytona.io/docs/en/computer-use) [verified]
- **Free-tier network restrictions:** not found. [unverified]
- **Billing cancellation:** charges may post up to 48 h after cancel. [Docs billing](https://www.daytona.io/docs/en/billing) [verified]

## Blocked / not verified

- No HTTP blocks encountered. Pages returned truncated or index-only content: `docs/en/sandboxes` (lifecycle sections cut; read via `.md` version), `changelog` (summary only), `guides/claude` and `guides/openai` (index only, no code).
- Not read in full: filesystem, git, LSP, PTY, volumes, snapshots, MCP tool list, V2 computer-use method list, daytona.io/pricing, daytona.io/startups.
- Conflicting: Tier 1 RAM 10 vs 20 GiB ([limits](https://www.daytona.io/docs/en/limits) [verified]); docs quickstart (v0) vs PyPI latest (v2) ([docs](https://www.daytona.io/docs/en/) [verified]; [PyPI](https://pypi.org/project/daytona/) [verified]); changelog shows Nov 2026 releases while public GitHub repo shows last release Jun 2026 and archived ([changelog](https://www.daytona.io/changelog) [verified]; [GitHub](https://github.com/daytonaio/daytona) [verified]).
- No official Daytona hackathon or sponsor page for the Vienna Grok event found. [unverified]
- Per-second pricing, free-tier credit amount, and EU data residency: not published on pages I read. [unverified]
