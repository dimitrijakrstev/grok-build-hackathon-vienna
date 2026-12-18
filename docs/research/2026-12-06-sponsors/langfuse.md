# Langfuse: research for Grok Build Hackathon Vienna (18 Dec 2026)

Research date: 2026-12-06. Tags: [verified] = official page fetched and read; [unverified] = from search snippet, adapted code, third-party source, or page unreachable.

## Key facts for the hackathon

- **Use Langfuse Cloud EU** at `https://cloud.langfuse.com` (set `LANGFUSE_BASE_URL`). Hobby (free) = 50k units/month, 30-day data access, 2 seats, community support only. [Pricing](https://langfuse.com/pricing) [verified]
- **Current SDKs are v5 (Python) and v6 (JS).** Install `pip install --upgrade "langfuse>=5"` (Python 3.11+) or `@langfuse/*@6` (Node 22+). Since 2026-11-16 Cloud is v4-only: SDK v2/v3 trace ingestion no longer works, so ignore old tutorials. [Python v5 guide](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5) [verified], [JS v6 guide](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6) [verified], [Compatibility](https://langfuse.com/docs/compatibility) [verified]
- **Grok is a documented OpenAI-SDK drop-in:** `from langfuse.openai import openai` plus `base_url="https://api.x.ai/v1"`. Only a Python example exists; no JS example. [xAI Grok page](https://langfuse.com/integrations/model-providers/xai-grok) [verified; v5 compatibility unverified]
- **Grok models are not in the built-in price list** (per the cost page). Add a custom model definition in Project Settings > Models or via `POST /api/public/models`, or cost shows as zero. [Token and cost tracking](https://langfuse.com/docs/observability/features/token-and-cost-tracking) [verified for the API and the zero-cost example; "Grok not built-in" unverified]
- **Public trace link for the demo:** `set_current_trace_as_public()` (Python `@observe`) or `span.set_trace_as_public()`, then `langfuse.get_trace_url()`. Anyone with the link can view the trace without login. No iframe embedding was found in Langfuse docs. [Trace URLs](https://langfuse.com/docs/observability/features/url) [verified]
- **One number on stage:** `langfuse.run_experiment(name, data, task, evaluators)` with an evaluator returning `Evaluation(name, value, comment)`, then `print(result.format())`. Results appear in the UI. [Experiments via SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) [verified for the API names; the full script is adapted from excerpts, so unverified as a whole]
- **Flush before exit or the trace may be lost:** `langfuse.flush()` in scripts (Python); `await otelSdk.shutdown()` in JS. [Python instrumentation](https://langfuse.com/docs/observability/sdk/python/instrumentation) [verified], [Experiments via SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) [verified]
- **Official MCP server** (read and write, tools for prompts, observations, scores, datasets, evaluators): `https://cloud.langfuse.com/api/public/mcp`, Basic auth with the public and secret key. Lets an agent read its own traces. [MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) [verified]
- **Self-hosting is not worth it for the event:** `git clone` + `docker compose up -d` gives a local stack at `localhost:3000` (7 services, 4 cores / 16 GiB / 100 GiB recommended). Use Cloud. [Docker Compose](https://langfuse.com/self-hosting/deployment/docker-compose) [verified]

## 1. Current product (late 2026)

Feature areas as listed on the docs home page:

- **Tracing:** LLM and non-LLM calls (retrieval, embeddings, APIs); agents can be shown as graphs. [Docs](https://langfuse.com/docs) [verified]
- **Sessions:** group traces by a `sessionId` (US-ASCII, under 200 chars). Python uses `propagate_attributes(session_id=...)`; JS uses `propagateAttributes({sessionId}, cb)`. [Sessions](https://langfuse.com/docs/observability/features/sessions) [verified]
- **Users:** cost and usage per custom `userId`, set via `propagate_attributes(user_id=...)`. [Python instrumentation](https://langfuse.com/docs/observability/sdk/python/instrumentation) [verified]
- **Scores:** numeric, boolean, or categorical, via SDK, API, UI, or annotation queues. [Evaluation overview](https://langfuse.com/docs/evaluation/overview) [verified]
- **Datasets:** UI, SDK, or OTel-based experiments can all use hosted datasets. [Datasets](https://langfuse.com/docs/evaluation/experiments/datasets) [verified]
- **Experiments:** SDK (`run_experiment`), or from the UI via "Run Experiment" with a dataset version. [Datasets](https://langfuse.com/docs/evaluation/experiments/datasets) [verified]
- **LLM-as-a-judge evaluators:** configured in the UI under **Evaluators > New evaluator**, or managed through the public API. Output is numeric, categorical, or boolean, plus reasoning. Judge model must support structured output. [LLM-as-a-judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) [verified]
- **Prompt management and playground:** versioned prompts with labels; interactive playground. [Docs](https://langfuse.com/docs) [verified]
- **Dashboards, annotation queues:** named on the docs home page; no detail page found. [Docs](https://langfuse.com/docs) [verified name only]
- **Public trace/session sharing:** see Section 4. Org admins can disable sharing, which breaks existing links until re-enabled. [Changelog 2026-11-19](https://langfuse.com/changelog/2026-11-19-disable-public-sharing) [unverified, search snippet]
- **AI Gateway** (beta): one endpoint for provider calls with analytics. Changelog 2026-11-10 says xAI credentials can be added. [Changelog 2026-11-10](https://langfuse.com/changelog/2026-11-10-ai-gateway-openrouter-vercel-xai.md) [unverified, search snippet only]

Billing unit: `Units = Traces + Observations + Scores + Facet results`. Evaluator-created and experiment-created items also count. [Billable units](https://langfuse.com/docs/administration/billable-units) [verified]. Hobby includes 50k units, then Core is $29/month with 100k units (overage $8 per 100k). [Pricing](https://langfuse.com/pricing) [verified]

## 2. Setup

**Cloud (about 5 minutes):**

1. Sign up at `https://cloud.langfuse.com/auth/sign-up`. [Get started](https://langfuse.com/docs/get-started) [verified]
2. Pick region by base URL: EU `https://cloud.langfuse.com` (default in docs), US `https://us.cloud.langfuse.com`, JP `https://jp.cloud.langfuse.com`, HIPAA `https://hipaa.cloud.langfuse.com`. [Get started](https://langfuse.com/docs/get-started) [verified]
3. Create keys in project settings (`pk-lf-...`, `sk-lf-...`). [Get started](https://langfuse.com/docs/get-started) [verified]
4. Env vars:

```bash
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # EU region
```
[Python setup](https://langfuse.com/docs/observability/sdk/python/setup) [verified]

Note: the Python SDK reads env vars, not `.env`. Use `set -a; . ./.env; set +a`, or `npx tsx --env-file=.env` for JS. [Get started](https://langfuse.com/docs/get-started) [verified]

**Self-host (Docker Compose, local testing only):**

```bash
git clone https://github.com/langfuse/langfuse.git
cd langfuse
docker compose up -d
```
Run the "Create the secrets" step first (writes `.env`). Then open `http://localhost:3000` and click Sign up. [Docker Compose](https://langfuse.com/self-hosting/deployment/docker-compose) [verified]. Web container is usually ready 2-3 minutes after start; health check waits up to 5 minutes. [Docker Compose](https://langfuse.com/self-hosting/deployment/docker-compose) [verified]. Needs Docker Desktop, plus openssl (WSL or Git Bash on Windows). [Docker Compose](https://langfuse.com/self-hosting/deployment/docker-compose) [verified]

## 3. Integrations

| Integration | Status | Source |
|---|---|---|
| OpenAI SDK (`langfuse.openai`) | Official, Python. Works with any OpenAI-compatible `base_url` in the Grok example. | [xAI page](https://langfuse.com/integrations/model-providers/xai-grok), [OpenAI page](https://langfuse.com/integrations/model-providers/openai-py) [verified] |
| xAI / Grok | Official page, Python only | [xAI page](https://langfuse.com/integrations/model-providers/xai-grok) [verified] |
| Vercel AI SDK | Official. OTel `LangfuseSpanProcessor` + `experimental_telemetry: { isEnabled: true }`. Example uses `@ai-sdk/openai` with no custom baseURL. | [Vercel page](https://langfuse.com/integrations/frameworks/vercel-ai-sdk) [verified] |
| OpenAI Agents SDK | Official, via OpenInference `OpenAIAgentsInstrumentor().instrument()`. Only shows OpenAI keys. | [OpenAI Agents page](https://langfuse.com/integrations/frameworks/openai-agents) [verified] |
| Claude Agent SDK | Official, via OpenInference `ClaudeAgentSDKInstrumentor().instrument()` | [Claude Agent page](https://langfuse.com/integrations/frameworks/claude-agent-sdk) [verified] |
| LangGraph / LangChain | Official, `from langfuse.langchain import CallbackHandler`; pass `config={"callbacks": [handler]}`. Examples use ChatOpenAI only. | [LangGraph page](https://langfuse.com/integrations/frameworks/langgraph) [verified] |
| LiteLLM | Official page URL returned 404 | [LiteLLM](https://langfuse.com/integrations/model-providers/litellm) [blocked] |
| `@observe` decorator | Python, v3+ SDK | [Python instrumentation](https://langfuse.com/docs/observability/sdk/python/instrumentation) [verified] |
| TS SDK | `@langfuse/tracing`, `@langfuse/otel`, `@langfuse/client` | [Get started](https://langfuse.com/docs/get-started) [verified] |
| Existing OTel | OTLP at `/api/public/otel`, Basic auth, header `x-langfuse-ingestion-version=4` | [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) [verified] |

Minimal Grok example, from the official page (Python):

```python
from langfuse.openai import openai
client = openai.OpenAI(
  api_key=os.environ.get("GROK_API_KEY"),
  base_url="https://api.x.ai/v1"  # Grok's endpoint
)
```
[xAI page](https://langfuse.com/integrations/model-providers/xai-grok) [verified excerpt; the page's model example is `grok-2-latest`, and its v5 behavior is unverified]

The OpenAI-SDK drop-in page says it "works with OpenAI and Azure OpenAI"; xAI is covered only by the Grok page. [OpenAI page](https://langfuse.com/integrations/model-providers/openai-py) [verified]

**MCP:**
- Official server endpoints: EU `https://cloud.langfuse.com/api/public/mcp`, US `https://us.cloud.langfuse.com/api/public/mcp`. Streamable HTTP. [MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) [verified]
- Claude Code command:

```bash
claude mcp add --transport http langfuse https://cloud.langfuse.com/api/public/mcp \
  --header "Authorization: Basic {your-base64-token}"
```
Token = `echo -n "pk-lf-...:sk-lf-..." | base64`. [MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) [verified]
- Read and write tools are both on by default; no built-in read-only mode. Restrict with a client-side tool allowlist. [MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) [verified]
- Docs-only MCP server exists at `https://langfuse.com/api/mcp` (docs search, no project data). [Search snippet](https://langfuse.com/docs/docs-mcp.md) [unverified]

## 4. Showing a live trace in the demo

- **Public link:** Python `langfuse.set_current_trace_as_public()` or `span.set_trace_as_public()`; JS `rootSpan.setTraceAsPublic()`. URL via `langfuse.get_trace_url()`; JS `await langfuse.getTraceUrl(rootSpan.traceId)`. [Trace URLs](https://langfuse.com/docs/observability/features/url) [verified]
- **Revocation:** "Unshare" in the trace's menu. Org admins can switch off public sharing, which breaks existing links until re-enabled. [Trace URLs](https://langfuse.com/docs/observability/features/url) [verified]; [Changelog 2026-11-19](https://langfuse.com/changelog/2026-11-19-disable-public-sharing) [unverified]
- **Embedding:** no Langfuse iframe or embed option found. Plan on opening the link in a browser tab. [Search](https://langfuse.com/docs/observability/features/url) [unverified: negative search result]
- **Agent graph and tool calls:** docs say agents can be shown as graphs; graph view video is dated 2026-07-13 by filename. [Docs](https://langfuse.com/docs) [verified feature; date unverified]
- **Latency and cost:** Trace shows token usage and latency per generation. Cost comes from usage plus model definitions. [xAI page](https://langfuse.com/integrations/model-providers/xai-grok) [verified for "token usage and latency" as a search-snippet claim, unverified]

**Custom model pricing (for Grok):**
1. Project Settings > Models > add a definition. Match pattern is Postgres regex, e.g. `(?i)^grok`. Prices per usage type (`input`, `output`). [Token and cost](https://langfuse.com/docs/observability/features/token-and-cost-tracking) [verified]
2. Or via API: `GET/POST /api/public/models`, `PUT/DELETE /api/public/models/{id}`. Body schema not on the page. [Token and cost](https://langfuse.com/docs/observability/features/token-and-cost-tracking) [verified endpoints; body unverified]
3. Pass usage explicitly so counts are right, e.g. `usage_details={"input": ..., "output": ...}`. Keys must be exclusive: subtract cached tokens from the parent bucket. [Token and cost](https://langfuse.com/docs/observability/features/token-and-cost-tracking) [verified]

## 5. One number: quick eval

**Dataset (Python):**

```python
from langfuse import get_client
langfuse = get_client()
langfuse.create_dataset(name="visual-qa")
langfuse.create_dataset_item(
    dataset_name="visual-qa",
    input={"text": "hello world"},
    expected_output={"text": "hello world"},
)
dataset = langfuse.get_dataset("visual-qa")
```
[Datasets](https://langfuse.com/docs/evaluation/features/datasets) [verified]

**Experiment:** Adapted from the official excerpts (API names verified, full script assembled by me):

```python
from langfuse import Evaluation, get_client
langfuse = get_client()

def my_task(*, item, **kwargs):
    ...  # call Grok here, return response text

def accuracy_evaluator(*, input, output, expected_output, metadata, **kwargs):
    ok = expected_output and expected_output.lower() in output.lower()
    return Evaluation(name="accuracy", value=1.0 if ok else 0.0, comment="match")

result = langfuse.run_experiment(
    name="grok-eval",
    data=local_data,   # or dataset.items
    task=my_task,
    evaluators=[accuracy_evaluator],
)
print(result.format())
```
[Experiments via SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) [verified for API names; assembled script unverified]

**Score a trace by hand** (e.g. a human or script judge):

```python
langfuse.create_score(name="correctness", value=0.9, trace_id="your-trace-id", data_type="NUMERIC")
```
[Scores via SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) [verified]. Score can be ingested before its trace exists. [Scores via SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) [verified]

**LLM-as-judge:** set up in the UI (Evaluators > New evaluator > LLM-as-a-judge), map `{{input}}` / `{{output}}`, choose score type and scope (observation or trace; scope cannot be changed later). Judge runs on the project default model unless set per evaluator. Docs give no creation code. [LLM-as-a-judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) [verified]

**Stage number:** the experiment `format()` output and the score in the UI. Note that each judge run adds billable units. [Billable units](https://langfuse.com/docs/administration/billable-units) [verified]

## 6. Gotchas

- **Flush or shutdown in short scripts:** Python `langfuse.flush()` (blocks until queued data is sent). JS `await otelSdk.shutdown()` before exit. [Python instrumentation](https://langfuse.com/docs/observability/sdk/python/instrumentation) [verified]; [Experiments via SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) [verified]
- **Async batching:** SDKs buffer in the background; `flush()` forces sending. No batch size or interval settings were documented. [Python instrumentation](https://langfuse.com/docs/observability/sdk/python/instrumentation) [verified]
- **Span export filter:** the SDK exports only LLM-related spans by default (`gen_ai.*` and known instrumentors). Custom filter: `should_export_span`. Non-LLM spans are dropped unless you change this. [Python setup](https://langfuse.com/docs/observability/sdk/python/setup) [verified]; [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) [verified]
- **OTel conflicts:** traces can be incomplete if a collector filter drops the root span; `userId`/`sessionId` must be on every span. [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) [verified]
- **Real-time data:** add `x-langfuse-ingestion-version: 4` header to OTLP; otherwise delay up to 10 minutes. [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) [verified]
- **Hobby rate limits:** General API 30 req/min, Observations API v2 30 req/min, Metrics API 100 req/day, Ingestion 1,000 req/min. Pulling many observations for an experiment may hit the 30/min limit. [Pricing](https://langfuse.com/pricing) [verified]; impact on your workflow [unverified]
- **Hobby limits:** 1 annotation queue, 2 alerts, no retention management. [Pricing](https://langfuse.com/pricing) [verified]
- **Legacy SDKs and APIs:** Cloud removed legacy ingestion on 2026-11-16; Python SDK v2 and older cannot send traces. Score ingestion still works. [Compatibility](https://langfuse.com/docs/compatibility) [verified]
- **Breaking changes in v5:** `api.scores_v3` replaced by `api.scores`; `set_current_trace_io()` removed (set input/output on the root observation). [Python v4 to v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5) [verified]
- **Score ingestion vs. trace timing:** scores can arrive before their trace. [Scores via SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) [verified]
- **Sampling:** no sampling env var (e.g. `LANGFUSE_SAMPLE_RATE`) documented on the pages read. [Python setup](https://langfuse.com/docs/observability/sdk/python/setup) [verified: absence on the page]

## Blocked / could not verify

- **404:** `https://langfuse.com/changelog` (listing), `https://langfuse.com/integrations/model-providers/litellm`, `https://langfuse.com/pricing-faq`. [blocked]
- **Integrations index** (`https://langfuse.com/integrations`): full list stripped from fetched copy; per-integration URLs taken from search, not the index. [blocked]
- **Unverified:** the Grok example's `langfuse.openai` path under SDK v5; whether a JS Grok example exists; the Grok built-in-pricing claim; the Hobby "units" definition beyond the billable-units page; the changelog entries from search snippets (2026-11-10, 2026-11-19, 2026-11-30); docs-only MCP details; embed support (none found).
- **Not researched:** Python `propagate_attributes` for `tags`/`metadata` (page did not cover it); dashboards and annotation-queue UI details; PyPI pin for `langfuse` v5 minor version.
