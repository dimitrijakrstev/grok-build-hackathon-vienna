# Apify as a tool layer for AI agents (Grok Build Hackathon Vienna, 18 Dec 2026)

Researched 2026-12-06. Tags: **[verified]** = primary page fetched and read in this session. **[unverified]** = search snippet, third-party Actor listing, or my inference.

## Key facts for the hackathon

- **Fastest integration path:** Apify's hosted MCP server at `https://mcp.apify.com` (Streamable HTTP, Bearer token). Gives the agent Actor search, Actor calls, docs search and web search/fetch. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified]
- **Grok can probably call it directly:** xAI's Responses API accepts remote MCP servers via a `tools` entry with `type: "mcp"` and `server_url`, plus an `authorization` field. [xAI remote MCP](https://docs.grok.com/developers/tools/remote-mcp) [verified]. Combining the two is **not tested** and no official xAI+Apify example exists. [unverified]
- **Best demo Actors (fast, cheap, reliable):** RAG Web Browser (`apify/rag-web-browser`, indicative 16–31 s per query), Google Search Scraper (`apify/google-search-scraper`), Google Maps Scraper (`apify/google-maps-scraper`). Avoid Website Content Crawler for live demos (no typical runtime published, headless runs slow). [RAG](https://apify.com/apify/rag-web-browser) [verified] [WCC](https://apify.com/apify/website-content-crawler) [verified]
- **Sync call has a hard 300 s cap:** `POST .../run-sync-get-dataset-items` returns HTTP 408 if the run exceeds 300 s. For anything longer use async start + polling or webhooks. [Sync endpoint](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post) [verified]
- **Credits:** Free plan is $5/month, no rollover, blocked when used up. No hackathon or sponsor credit program found for 2026. Ask Apify or the organisers directly. [Pricing](https://apify.com/pricing) [verified] [no program found: unverified]
- **Cost of a demo is cents:** Google SERP scraper ~$1.80 per 1,000 result pages; RAG Web Browser from $1.33 per 1,000 fetched pages; Google Maps ~$1.50 per 1,000 places. [GSS](https://apify.com/apify/google-search-scraper) [verified] [RAG](https://apify.com/apify/rag-web-browser) [verified] [GMaps](https://apify.com/apify/google-maps-scraper) [verified]
- **Social scrapers are the risky part:** X/Instagram/TikTok/LinkedIn prices and reliability come only from third-party listings (and some report surprise charges). Test each live before the event. [see section 3] [unverified]
- **Grok Build has an Apify plugin:** `grok plugin install apify/apify-grok-build-plugin`, then OAuth via `/mcps`. This is for the Grok coding agent, not the xAI API. [Grok Build](https://docs.apify.com/integrations/grok-build.md) [verified]
- **Limits to design around:** MCP rate limit 20 req/s per user (HTTP 429); `call-actor` waits at most 45 s (`waitSecs`, default 30). [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified]

## 1. Platform basics

- **Actor:** a serverless program (Docker image built from source) that runs on Apify with its own compute, memory and disk per run. [Runs and builds](https://docs.apify.com/platform/actors/running/runs-and-builds) [verified]
- **Apify Store:** public catalogue of Actors, each with input schema, README, pricing and stats. Store Actors are the scrapers listed in section 3. [Actors in Store](https://docs.apify.com/actors/running/actors-in-store) [unverified: search snippet only]
- **Runs:** statuses READY, RUNNING, TIMING-OUT, ABORTING, SUCCEEDED, FAILED, TIMED-OUT, ABORTED. The page gives no default timeout value. [Runs and builds](https://docs.apify.com/platform/actors/running/runs-and-builds) [verified]
- **Storage:** Datasets (per-run results, table/JSON/Excel export), Key-value stores (any data type, e.g. screenshots or HTML), Request queues (URL management for crawls). [Storage](https://docs.apify.com/platform/storage) [verified]
- **Retention:** unnamed storages beyond the 10 most recent runs are deleted at expiry; named storages are kept indefinitely. Free plan keeps the 10 most recent runs for 4 months. Storage names up to 63 characters. Default storage rate limit 60 req/s per object. [Storage](https://docs.apify.com/platform/storage) [verified]
- **Webhooks:** the only action is a POST to a URL. Run events: `ACTOR.RUN.CREATED`, `ACTOR.RUN.SUCCEEDED`, `ACTOR.RUN.FAILED`, `ACTOR.RUN.ABORTED`, `ACTOR.RUN.TIMED_OUT`, `ACTOR.RUN.RESURRECTED`. Default payload: `actorId`, `actorTaskId`, `actorRunId`. Retry behaviour not documented on the fetched pages. [Webhooks](https://docs.apify.com/platform/integrations/webhooks) [verified] [Events](https://docs.apify.com/platform/integrations/webhooks/events) [verified]
- **Schedules:** cron (six fields, seconds optional), shortcuts `@hourly` etc., timezone and DST support, minimum interval 10 s. New schedules start **disabled**. Each schedule can run up to 10 Actors and 10 tasks. [Schedules](https://docs.apify.com/platform/actors/running/schedules) [verified]
- **Proxies:** Datacenter (fastest, cheapest), Residential (least likely blocked), Google SERP, Unblocker (anti-bot/captcha bypass). External connections need a paid plan. Inside Actors, use `Actor.createProxyConfiguration()` (JS) or `Actor.create_proxy_configuration()` (Python). Rates not on the fetched page. [Proxy](https://docs.apify.com/platform/proxy) [verified]

**Python: run an Actor and read dataset items** (official docs, Actor call pattern) [verified]:
```python
from apify_client import ApifyClient
client = ApifyClient(token='YOUR_API_TOKEN')
run = client.actor("apify/google-search-scraper").call(run_input=run_input)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item)
```
Source: [Academy: run Actor and retrieve data](https://docs.apify.com/academy/api/run-actor-and-retrieve-data-via-api) [verified]. Install command not shown on fetched pages (presumably `pip install apify-client`) [unverified].

**JavaScript equivalent** [verified, same source]:
```js
import { ApifyClient } from 'apify-client';
const client = new ApifyClient({ token: 'YOUR_API_TOKEN' });
const run = await client.actor('apify/google-search-scraper').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();
```

**Sync one-shot (no client):** `POST https://api.apify.com/v2/actors/{actorId}/run-sync-get-dataset-items` where `actorId` may be `owner~actor-name` (e.g. `compass~google-maps-extractor`). POST body is the Actor INPUT. Query params: `format` (json default, jsonl, csv, xlsx, ...), `clean`, `limit`, `offset`. Status codes: 400 bad input, 401 bad token, 402 plan limit or locked dataset, 408 run over 300 s, 429 rate limit. Auth method is not stated on the page; use `Authorization: Bearer <token>` [unverified]. [Sync endpoint](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post) [verified]

## 2. Apify MCP server

**Hosted (recommended for demo):** `https://mcp.apify.com`. OAuth opens a browser on first connection, or send a token header. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified]
```json
{
  "mcpServers": {
    "apify": {
      "url": "https://mcp.apify.com",
      "headers": { "Authorization": "Bearer <APIFY_TOKEN>" }
    }
  }
}
```

**Local (stdio):** Node 22+, run via `npx -y @apify/actors-mcp-server` with `APIFY_TOKEN` in env. [actors-mcp-server README](https://github.com/apify/actors-mcp-server) [verified]
```json
{ "mcpServers": { "actors-mcp-server": { "command": "npx", "args": ["-y", "@apify/actors-mcp-server"], "env": { "APIFY_TOKEN": "YOUR_APIFY_TOKEN" } } } }
```

**Tools and selection:**
- Default set: `actors` and `docs` categories, `apify/web-search`, `apify/web-fetch`, `report-problem`. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified]
- `tools` URL parameter **replaces** the defaults, e.g. `https://mcp.apify.com?tools=actors,docs,apify/web-search,apify/web-fetch` or `?tools=apify/instagram-scraper,apify/google-search-scraper`. Set it explicitly in production. [verified]
- Tokenless access only works with the six discovery/doc tools (`search-actors`, `fetch-actor-details`, `search-apify-docs`, `fetch-apify-docs`, `apify-api-search`, `apify-api-details`). Running Actors and reading storage always need auth. [verified]

**Dynamic discovery:** agents use `search-actors` → `fetch-actor-details` (input schema, README, pricing) → `call-actor` (runs by name). `call-actor` returns run status and storage IDs, **not** the data; read results with `get-dataset-items`. Loading `call-actor` auto-adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record`, `abort-actor-run`. Each loaded Actor gets its own tool named `{username}--{actor-name}`, e.g. `apify--web-search`. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified] [actors-mcp-server README](https://github.com/apify/actors-mcp-server) [verified]

**Limits:** 20 req/s per user (429 on excess); `call-actor` `waitSecs` 0–45 (default 30); full-permission Actors excluded; output schemas over 64 KB truncated to field names/types. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified]

**Clients named in docs:** claude.ai, Claude Desktop, VS Code, Claude Code, Grok Build (listed as "formerly Cursor"), GitHub Copilot, Codex. Claude Code: `claude mcp add apify "https://mcp.apify.com" -t http`. [MCP docs](https://docs.apify.com/platform/integrations/mcp) [verified] [README](https://github.com/apify/actors-mcp-server) [verified]

**Remote vs local:** hosted = no install, OAuth or token; local = `npx` with token, needed only if the client cannot reach remote MCP. [verified]

**Can Grok use it directly?** The xAI remote MCP tool entry (from xAI's Responses API docs, verified):
```
"type": "mcp",
"server_url": "https://mcp.deepwiki.com/mcp",
"server_label": "deepwiki",
```
Supported: Streamable HTTP and SSE only. `authorization` (sets Authorization header) and `headers` exist in the parameter table. Unsupported: `require_approval`, `connector_id`. Base URL `https://api.x.ai/v1`, example model `grok-4.7`. [xAI remote MCP](https://docs.grok.com/developers/tools/remote-mcp) [verified, redirected from docs.x.ai]. Substituting `https://mcp.apify.com` and the token in `authorization` should work [unverified: untested].

**Claude Code** can use it directly (documented above) [verified].

## 3. Agent-oriented Actors

| Actor | Use in demo | Pricing (source) | Latency / notes |
|---|---|---|---|
| `apify/rag-web-browser` | Best default: search + clean Markdown in one call | From $1.33 / 1,000 fetched pages, pay-per-event [RAG](https://apify.com/apify/rag-web-browser) [verified] | Indicative: 16 s (8 GB, 1 result) to 31 s (4 GB, 3 results) [RAG](https://apify.com/apify/rag-web-browser) [verified]. `scrapingTool: raw-http` ~2x faster on static sites. |
| `apify/google-search-scraper` | SERP JSON (organic, PAA, AI Overviews) | From $1.80 / 1,000 SERP pages [GSS](https://apify.com/apify/google-search-scraper) [verified] | Not published. Input `queries`, `maxPagesPerQuery` (~10 results/page). |
| `apify/google-maps-scraper` | Local businesses, reviews, hours | From $1.50 / 1,000 places [GMaps](https://apify.com/apify/google-maps-scraper) [verified] | Not published. Inputs `searchStringsArray`, `locationQuery`, `maxCrawledPlacesPerSearch`. |
| `apify/website-content-crawler` | Crawl a site to Markdown for RAG | $0.25/CU baseline; ~$0.2 (HTTP) to $0.5–5 (browser) per 1,000 pages [WCC](https://apify.com/apify/website-content-crawler) [verified] | No typical runtime published. Default request timeout 60 s. Too slow for live demo unless pre-run. |
| X/Twitter (apidojo Tweet Scraper V2) | Social posts | ~$0.40 / 1,000 tweets [search snippet] [unverified] | Maintainer: single-tweet fetch better on the "Unlimited" variant; users report surprise charges [unverified]. |
| Instagram Profile Scraper (`apify/instagram-profile-scraper`) | Profile stats | ~$2.30 / 1,000 results [search snippet] [unverified] | Needs proxies; ToS risk. |
| TikTok Scraper (community) | Videos/profiles | Pay-per-usage or ~$0.75 / 1,000 results (varies by listing) [search snippet] [unverified] | Clockworks TikTok price not found. |
| LinkedIn scrapers | Profiles | No official per-result price found [unverified] | Highest ToS/legal risk; avoid on stage. |

Recommendation: RAG Web Browser + Google Search Scraper as the live-demo core. Google Maps as a second "real-world" tool. Pre-run social scrapers and cache results; do not depend on them live.

## 4. Integrations

- **Official integration index:** LangChain, OpenAI Agents SDK, Vercel AI SDK, Google ADK, Pinecone; Claude, ChatGPT/Codex, Grok, GitHub Copilot, VS Code, others; n8n, Make, Zapier, Gumloop; webhooks and API. [Integrations index](https://docs.apify.com/platform/integrations) [verified]
- **LangChain (Python only):** `pip install langchain-apify`. Tool `ApifyScrapeUrlTool()` scrapes a URL to markdown with no Actor ID. [LangChain](https://docs.apify.com/integrations/langchain.md) [verified]
```python
import os
from langchain_apify import ApifyScrapeUrlTool
os.environ["APIFY_TOKEN"] = "Your Apify API token"
tool = ApifyScrapeUrlTool()
print(tool.invoke({"url": "https://docs.apify.com"}))
```
  Only LLM shown is OpenAI (`ChatOpenAI`); **no xAI/Grok example** [verified].
- **OpenAI Agents SDK:** `MCPServerStreamableHttp` pointed at `https://mcp.apify.com` with `Authorization: Bearer`. Docs say `pip install agents openai`; the SDK is normally published as `openai-agents` [unverified: check PyPI]. Only OpenAI models shown. [OpenAI Agents](https://docs.apify.com/integrations/openai-agents.md) [verified]
- **Vercel AI SDK (TypeScript):** `experimental_createMCPClient` + `StreamableHTTPClientTransport` to `https://mcp.apify.com`; model via OpenRouter. Sample uses `x-ai/grok-4-fast` through Apify's OpenRouter proxy, which bills LLM tokens to the Apify account. Install: `npm install @modelcontextprotocol/sdk @openrouter/ai-sdk-provider ai`. [Vercel AI SDK](https://docs.apify.com/integrations/vercel-ai-sdk.md) [verified]
- **Grok (Apify docs):** covers Grok Build and Grok Bot via the Apify plugin only; no xAI API code [verified]. Grok Build: `grok plugin install apify/apify-grok-build-plugin`; in-session `/mcps` → `i` → Allow access (OAuth) [verified]. Token alternative for CLI: `apify login -t <TOKEN>` [verified].
- **Webhooks and n8n/Make/Zapier:** listed in the integrations index [verified], not walked through.

## 5. Pricing and limits

- **Free:** $0, $5 usage per month, no rollover, expires each cycle; blocked when used up [Pricing](https://apify.com/pricing) [verified].
- **Starter:** $19/month ($17 annual), $19 usage included, $0.20/CU, 32 concurrent runs [Pricing](https://apify.com/pricing) [verified].
- **Business:** $999/month ($899 annual), $0.13/CU, 256 concurrent runs [Pricing](https://apify.com/pricing) [verified].
- **Creator:** $1/month; one-time $500 platform usage for first 6 months; publishing limited to universal Actors [Creator plan](https://apify.com/pricing) [verified]. Relevant if the team builds its own Actor for the demo.
- **Discounts:** startups 30% off Scale; students 50% off Starter/Scale/Business; nonprofits [Pricing](https://apify.com/pricing) [verified]. Startup page points to a form, contact hello@apify.com [unverified: search snippet].
- **Pricing models:** pay-per-event (developer-set price per result or event), pay-per-usage (compute units, storage, proxy, transfer). CU = 1 GB RAM for 1 hour [Pricing](https://apify.com/pricing) [verified].
- **Hackathon credits:** none found for 2026. The Apify $1M Challenge (2025/26) had a $2,000 credit prize but ended 31 Jan 2026 [unverified: search snippets, Luma page].

## 6. Demo patterns and gotchas

- **Latency:** sync endpoint caps at 300 s; `call-actor` waits max 45 s. Start the run, return a "working" state, and poll `get-dataset-items` or use a webhook. [verified]
- **Cold start / warm-up:** builds are Docker images; cold-start behaviour is not documented. Pre-run the demo query 10 minutes before. [Runs and builds](https://docs.apify.com/platform/actors/running/runs-and-builds) [verified: build info; cold-start claim unverified]
- **Caching:** store results in a named dataset or key-value store (retained indefinitely) to replay a demo offline. [Storage](https://docs.apify.com/platform/storage) [verified]
- **Proxies:** social and Google sites block datacenter IPs; use residential or Google SERP proxy in `proxyConfiguration`. External use requires a paid plan (not Free). [Proxy](https://docs.apify.com/platform/proxy) [verified]
- **Consistency:** SERP and social results vary run to run; freeze a sample output for the judges' reference. [unverified: general advice]
- **ToS / legal:** scraping Instagram, LinkedIn and X personal data can violate platform terms and privacy law (GDPR applies in Vienna). Prefer public pages, RAG Web Browser and Google data for the demo. [unverified: general legal guidance, not from Apify docs]
- **Metered spend:** `maxResults`/`maxPagesPerQuery`/`maxCrawledPlacesPerSearch` cap cost; set them small for live runs. [verified: input fields on Actor pages]

## Blocked

- docs.x.ai redirected to docs.grok.com (followed; verified).
- No pages were blocked outright. Apify's `docs.apify.com/platform/integrations/webhooks` gave only a high-level overview; event list came from the events subpage.
- Not fetched directly (snippets only): Apify startup/challenge pages, Instagram/TikTok/LinkedIn/X Actor pricing pages, Apify Store Actors' stats.

## Could not verify

- Working Grok (xAI API) + Apify MCP call end to end. Both sides documented; combination untested.
- Official install commands for `apify-client` (pip and npm).
- Whether `mcp.apify.com` accepts the Bearer token in xAI's `authorization` field.
- Webhook retry policy and payload shape beyond the default three fields.
- Cold-start and typical run times for Google SERP, Google Maps and social scrapers.
- Current 2026 hackathon or sponsor credit program.
