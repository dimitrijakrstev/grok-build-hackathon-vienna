# xAI API (Grok) as a developer platform - research, 2026-12-06

Scope: Grok models and API surface for the Grok Build Hackathon Vienna (18 Dec 2026). Research date 2026-12-06.
Legend: **[verified]** = read on an official xAI page (docs.grok.com, the renamed docs.x.ai, or the official xai-org GitHub). **[unverified]** = secondary source, search snippet, or my inference.
Note: most docs pages show no publication date. Where a page is dated, it is shown.

## Key facts for the hackathon

- **Base URL and auth:** `https://api.x.ai/v1`, key in `XAI_API_KEY`, Bearer auth. Use the **Responses API** (`POST /v1/responses`). Chat Completions is marked legacy and the Anthropic `/v1/messages` endpoint is marked fully deprecated. [verified](https://docs.grok.com/developers/quickstart), [verified](https://docs.grok.com/developers/rest-api-reference/inference/legacy), [verified](https://docs.grok.com/developers/model-capabilities/legacy/chat-completions)
- **Flagship:** `grok-4.7` (alias `grok-4.7-latest`), 500k context, text+image in, text out, reasoning effort low/medium/high (default)/xhigh, knowledge cutoff May 2026. $2 / $0.50 cached / $6 per 1M (<200k prompt), $4 / $1 / $12 (>=200k). [verified](https://docs.grok.com/docs/models/grok-4.7), [verified](https://docs.grok.com/docs/pricing)
- **Cheapest usable text model:** `grok-4.3` (1M context, reasoning can be turned off with `none`): $1.25 / $0.20 / $2.50 per 1M. [verified](https://docs.grok.com/docs/pricing)
- **OpenAI SDK works** by setting `base_url="https://api.x.ai/v1"`. Official xAI Python SDK is `xai-sdk` (gRPC, latest 1.21.0, 23 Oct 2026, Python >=3.10). [verified](https://docs.grok.com/developers/quickstart), [verified](https://github.com/xai-org/xai-sdk-python), [verified](https://pypi.org/project/xai-sdk/)
- **Agent-loop traps:** reasoning models cannot disable reasoning (except grok-4.3); `presence_penalty`, `frequency_penalty`, `stop` unsupported on reasoning models; `parallel_tool_calls` is on by default; function calls arrive whole, not streamed. [verified](https://docs.grok.com/developers/model-capabilities/text/reasoning), [verified](https://docs.grok.com/developers/tools/function-calling)
- **Billing gotcha:** default invoiced limit is $0, so once prepaid credits run out requests are rejected. Keep the team funded and check balance before the demo. [verified](https://docs.grok.com/console/billing)
- **Do NOT enable Zero Data Retention for the hackathon:** under ZDR the stateful Responses API (`previous_response_id`) and Batch API are unavailable. [verified](https://docs.grok.com/developers/faq/security)
- **Grok Build deprecation:** `grok-build-0.1` reached end of life 19 Nov 2026 and is no longer served on the API. [verified](https://docs.grok.com/developers/release-notes)

---

## 1. Model lineup

### 1a. Text / reasoning / coding (per 1M tokens, USD)

| Model id (alias) | Use | Context | Input | Cached input | Output | Reasoning effort | Newest / notes |
|---|---|---|---|---|---|---|---|
| `grok-4.7` (`grok-4.7-latest`) | Frontier: coding, agentic tasks, knowledge work; text+image in | 500k | $2.00 (<200k) / $4.00 (>=200k) | $0.50 / $1.00 | $6.00 / $12.00 | low, medium, **high (default)**, xhigh; cannot disable | Newest. Released Sep 2026 [unverified exact day]. Knowledge cutoff May 2026 |
| `grok-4.6` (`grok-4.6-latest`) | General reasoning, coding; text+image in | 500k | $2.00 / $4.00 | $0.50 / $1.00 | $6.00 / $12.00 | low, medium, high (default), xhigh; cannot disable | Released Aug 2026 (release notes) |
| `grok-4.5` | Reasoning; text+image? (not stated) | 500k | $2.00 / $4.00 | $0.30 / $0.60 | $6.00 / $12.00 | low, medium, high (default); xhigh treated as high | Released Jul 2026; also in EU console |
| `grok-4.3` | Cheap general text | 1M | $1.25 / $2.50 | $0.20 / $0.40 | $2.50 / $5.00 | none, low (default), medium | Only model where reasoning can be `none` |
| `grok-4.20-0309-reasoning` | Reasoning | 1M | $1.25 / $2.50 | $0.20 / $0.40 | $2.50 / $5.00 | per-ID | Older (Mar 2026) |
| `grok-4.20-0309-non-reasoning` | Non-reasoning | 1M | $1.25 / $2.50 | $0.20 / $0.40 | $2.50 / $5.00 | n/a | Older |
| `grok-4.20-multi-agent-0309` | Multi-agent; effort sets agent count (4 or 16) | 1M | $1.25 / $2.50 | $0.20 / $0.40 | $2.50 / $5.00 | low..xhigh = agent count | Older |
| `grok-4.7-fast` | Fast variant | - | **Not on public API**: only Cursor and Grok Build. $4 / $1 / $12 (<200k), $6 / $1.50 / $18 (>=200k) | | | | [verified](https://docs.grok.com/docs/pricing) |

Sources: [verified](https://docs.grok.com/docs/pricing), [verified](https://docs.grok.com/docs/models), [verified](https://docs.grok.com/docs/models/grok-4.7), [verified](https://docs.grok.com/docs/models/grok-4.6), [verified](https://docs.grok.com/developers/model-capabilities/text/reasoning), [verified](https://docs.grok.com/developers/release-notes). Release months from the release-notes page [verified]. Exact Grok 4.7 release day 21 Sep 2026 is from secondary coverage only [unverified](https://www.cometapi.com/en/models/xai/grok-4-7).
- Knowledge cutoff: only grok-4.7 states one (May 2026). Others: not stated. [verified](https://docs.grok.com/docs/models)
- grok-4.5 and grok-4.6 modalities: 4.6 is text+image in [verified](https://docs.grok.com/docs/models/grok-4.6); 4.5 modalities not stated on fetched pages.
- Long-context rule: a request with prompt >=200k tokens is billed at the higher rate for ALL tokens in that request. [verified](https://docs.grok.com/docs/pricing)

### 1b. Multipliers and add-ons

| Item | Price / rule | Source |
|---|---|---|
| Batch API | 20% off for grok-4.7, 4.6, 4.5, 4.3, 4.20 models (input, cached, output, reasoning). Image/video batch at standard rate | [verified](https://docs.grok.com/docs/pricing) |
| Priority processing | 2x standard; billed only if response has `"service_tier": "priority"`; not for batch/image/video | [verified](https://docs.grok.com/docs/pricing) |
| US regional endpoint (`us.api.x.ai/v1`) | +10% on grok-4.7 and grok-4.6 only | [verified](https://docs.grok.com/developers/regions) |
| Web search tool | $5 / 1k calls | [verified](https://docs.grok.com/docs/pricing) |
| X search tool | $5 / 1k posts; $10 / 1k profiles | [verified](https://docs.grok.com/docs/pricing) |
| Code execution tool | $5 / 1k calls | [verified](https://docs.grok.com/docs/pricing) |
| Collections / file_search | $2.50 / 1k calls | [verified](https://docs.grok.com/docs/pricing) |
| Files storage / download | $0.025 / GiB / day; $0.20 / GiB download | [verified](https://docs.grok.com/docs/pricing) |
| Usage-guideline violation fee | $0.05 / request caught pre-generation (Responses) | [verified](https://docs.grok.com/docs/pricing) |

### 1c. Image, video, voice, audio

| Model id | Use | Price | Source |
|---|---|---|---|
| `grok-imagine-image` | Image gen | $0.02 / image | [verified](https://docs.grok.com/docs/pricing) |
| `grok-imagine-image-2.0` | Image gen/edit (quality auto) | $0.04 / image | [verified](https://docs.grok.com/docs/pricing) |
| `grok-imagine-video` | Video | $0.050 / sec | [verified](https://docs.grok.com/docs/pricing) |
| `grok-imagine-video-1.5` | Video (text/image/reference-to-video, 1080p) | $0.080 / sec | [verified](https://docs.grok.com/docs/pricing) |
| `grok-imagine-video-1.5-lite` | Video | $0.020 / sec | [verified](https://docs.grok.com/docs/pricing) |
| `grok-voice-3.0` (alias `grok-voice-latest`) | Speech-to-speech | $0.08 / min ($4.80/hr) + $0.004 per text input | [verified](https://docs.grok.com/docs/pricing) |
| `grok-voice-2.0` | **Deprecated** | same as 3.0 | [verified](https://docs.grok.com/developers/release-notes) |
| `grok-voice-transcribe-2.0` | STT (default) | $0.10/hr REST, $0.20/hr streaming | [verified](https://docs.grok.com/docs/pricing) |
| TTS (not model-id specific) | | $15.00 / 1M characters | [verified](https://docs.grok.com/docs/pricing) |

- Image quality/aspect: `quality` `low|medium|auto`, `aspect_ratio` incl. `21:9`, `resolution` `1k|2k`. [verified](https://docs.grok.com/developers/model-capabilities/images/generation)
- `grok-imagine-image-quality` and `grok-imagine-image-pro` route to `grok-imagine-image-2.0-low` since 2 Nov 2026. [verified](https://docs.grok.com/developers/release-notes)

---

## 2. API surface

| Item | Value | Status | Source |
|---|---|---|---|
| Base URL (global) | `https://api.x.ai/v1` | Current. xAI may route between regions | [verified](https://docs.grok.com/developers/regions) |
| Base URL (US) | `https://us.api.x.ai/v1` | Serves only grok-4.7 and grok-4.6; others 404. Image/video not served. Same keys | [verified](https://docs.grok.com/developers/regions) |
| EU endpoint | not documented | Grok 4.5 "available in the EU" in console (Jul 2026) only | [verified](https://docs.grok.com/developers/release-notes) |
| Auth | `Authorization: Bearer $XAI_API_KEY` | Current | [verified](https://docs.grok.com/developers/model-capabilities/text/generate-text) |
| Responses | `POST /v1/responses`, `GET/DELETE /v1/responses/{id}` | **Preferred** | [verified](https://docs.grok.com/developers/model-capabilities/text/generate-text) |
| Chat Completions | `POST /v1/chat/completions` | Marked deprecated/legacy ("strictly worse" than Responses) | [verified](https://docs.grok.com/developers/model-capabilities/legacy/chat-completions) |
| Legacy completions | `POST /v1/completions` | Legacy, not for reasoning models | [verified](https://docs.grok.com/developers/rest-api-reference/inference/legacy) |
| Anthropic-compatible | `POST /v1/messages`, `POST /v1/complete` | **Fully deprecated**. Use Responses or gRPC | [verified](https://docs.grok.com/developers/rest-api-reference/inference/legacy) |
| Batch | `POST /v1/batches`, `.../requests`, `GET .../results`, `:cancel`, `GET /v1/batches` | Current | [verified](https://docs.grok.com/developers/advanced-api-usage/batch-api) |
| Files | `POST /v1/files` (JSONL input for batch) | Current; blocked under ZDR | [verified](https://docs.grok.com/developers/advanced-api-usage/batch-api) |
| Models list | `GET /v1/models`, `/v1/language-models`, `/v1/image-generation-models`, `/v1/video-generation-models` | Current; lists pricing and reasoning effort fields | [verified](https://docs.grok.com/developers/rest-api-reference/inference/models) |
| Embeddings | none listed in API reference | Not documented | [verified](https://docs.grok.com/developers/rest-api-reference/inference/models) |
| Images | `POST /v1/images/generations`, `/v1/images/edits`, `GET /v1/images/{request_id}` | Current | [verified](https://docs.grok.com/developers/model-capabilities/images/generation) |
| Video | `POST /v1/videos/generations` (also edits, extensions) | Current | [verified](https://docs.grok.com/developers/advanced-api-usage/batch-api) |

**SDKs**
- **OpenAI SDK** (Python/JS): set `base_url`/`baseURL` to `https://api.x.ai/v1`. Docs examples use `client.responses.create`. [verified](https://docs.grok.com/developers/quickstart)
- **xAI Python SDK** `xai-sdk` (gRPC; sync `Client` and async `AsyncClient`; reads `XAI_API_KEY`; default timeout 1620 s). Features: chat append/sample, streaming, function calling, server-side tools (web/X search, code exec, image gen), Pydantic structured outputs, deferred chat, tokenization, models, OpenTelemetry. Default host for the SDK is `us.api.x.ai` per regions page, which means the US endpoint for SDK users [verified](https://github.com/xai-org/xai-sdk-python), [verified](https://docs.grok.com/developers/regions). Version 1.21.0 released 23 Oct 2026; 1.19.0 fixed tool-call replay bug [verified](https://github.com/xai-org/xai-sdk-python/releases). Install: `pip install xai-sdk`.
- **Vercel AI SDK** `@ai-sdk/xai` (`npm install ai @ai-sdk/xai zod`). Maintained by Vercel, not xAI; official docs still reference it. [verified](https://docs.grok.com/developers/quickstart), [unverified maintainer](https://socket.dev/npm/package/@ai-sdk/xai/overview/4.0.52)
- No official xAI JavaScript SDK found. Use the OpenAI JS SDK. [unverified: search found none]
- **Anthropic SDK:** deprecated on xAI side. Do not rely on it. [verified](https://docs.grok.com/developers/rest-api-reference/inference/legacy)

---

## 3. Function calling, tools, structured output, streaming, reasoning

**Tool calling** [verified](https://docs.grok.com/developers/tools/function-calling)
- Tool shape (Responses): `{"type":"function","name":...,"description":...,"parameters":{JSON Schema, object root}}`. Root `oneOf`/`anyOf` allowed only if all branches are objects. Max 1,000 tools.
- `tool_choice`: `auto` (default), `required`, `none`, or forced `{"type":"function","name":"..."}`. Chat Completions uses a nested `function` object; each endpoint rejects the other's form.
- **Parallel calls:** on by default. Disable with `parallel_tool_calls: false`. Process all calls before continuing.
- **Returning results:** send `{"type":"function_call_output","call_id":...,"output": "<string>"}` and pass `previous_response_id`.
- **Streaming:** function calls arrive whole in one chunk; no argument deltas documented.
- **Server-side tools** `web_search`, `x_search` run on xAI and can be mixed with client tools. In xai-sdk, filter with `get_tool_call_type(tool_call) == "client_side_tool"`.
- Web search options: `filters.allowed_domains` or `excluded_domains` (max 5, not both), `enable_image_understanding`, `user_location`. Citations: `response.citations` in xai-sdk. [verified](https://docs.grok.com/developers/tools/web-search)

**Structured outputs** [verified](https://docs.grok.com/developers/model-capabilities/text/structured-outputs)
- Responses: `text.format = {"type":"json_schema","name":...,"schema":{...}}`; also `json_object` or `text`.
- Tool arguments are implicitly `strict`.
- Python: `chat.parse(Model)` in xai-sdk; OpenAI SDK `responses.parse(text_format=Model)`. JS: `zodTextFormat` -> `output_parsed`.
- Gotchas: `additionalProperties` defaults to **false** when `properties` is declared; `pattern` must match the whole string; `format` checks syntax only; `oneOf` can match several branches; empty `enum`/`anyOf`/`oneOf`/`allOf` rejected; `items` as array rejected (use `prefixItems`); no `\b`, `\B`, `\p{}`, backreferences in regex.
- Not enforced: `not`, `if/then/else`, `multipleOf`, `uniqueItems`, `contains`, most `format`.

**Streaming** [verified](https://docs.grok.com/developers/model-capabilities/text/streaming)
- `stream: true` on Responses. Events: `response.created`, `response.in_progress`, `response.output_item.added/done`, `response.reasoning_summary_text.delta/done`, `response.output_text.delta/done`, `response.completed` (includes `usage`).
- Responses stream has no `[DONE]` sentinel; `response.completed` ends it. Chat Completions ends with `data: [DONE]`.
- Tool-call streaming events are undocumented.
- Chat Completions reasoning arrives in `delta.reasoning_content`; examples print only `content`.

**Reasoning** [verified](https://docs.grok.com/developers/model-capabilities/text/reasoning)
- Parameter: Responses `reasoning: {"effort": "..."}`; Chat Completions / xai-sdk `reasoning_effort`.
- Visibility: summaries stream for grok-4.7; raw reasoning is not readable. Request `include: ["reasoning.encrypted_content"]` to get encrypted reasoning (grok-4.7 always returns it on Responses). Send reasoning items back unchanged in later turns.
- Encrypted reasoning is **team-scoped**: ciphertext from another team is silently ignored (200). Altered ciphertext returns 400.
- Reasoning tokens are billed and reported as `reasoning_tokens` in usage.
- Unsupported on reasoning models: `presence_penalty`, `frequency_penalty` (Chat Completions returns 400; Responses ignores), `stop`.
- `none` effort returns 400 on every model except grok-4.3.

**Prompt caching** [verified](https://docs.grok.com/docs/pricing), [verified](https://docs.grok.com/developers/regions), [verified](https://docs.grok.com/developers/quickstart)
- Cached input billed at reduced rate (see tables). Cached tokens still count toward TPM.
- Set `prompt_cache_key` (or header `x-grok-conv-id` on Chat Completions) to make hits reliable. Cache hits are not shared across the global and US endpoints; keep one conversation on one endpoint.
- Context compaction is recommended for long agent loops. [verified](https://docs.grok.com/developers/grok-4-7)

**Responses state:** stored 30 days by default, then deleted. `store: false` to avoid storage. Responses stateful chaining needs storage (unavailable under ZDR). [verified](https://docs.grok.com/developers/model-capabilities/text/generate-text), [verified](https://docs.grok.com/developers/faq/security)

---

## 4. Rate limits, tiers, credits, privacy, regions

**Rate limits** [verified](https://docs.grok.com/developers/rate-limits)
- Limits per model: RPS (derived from RPM/48, min 2) and TPM. Prompt, completion, reasoning and cached tokens all count toward TPM.
- Tiers by cumulative spend since 1 Jan 2026, auto-upgrade, never downgrade: T0 $0; T1 $50; T2 $250; T3 $1,000; T4 $5,000; Enterprise on request.

| Model | RPS T0 / T1 / T2 / T3 / T4 | TPM T0 / T1 / T2 / T3 / T4 |
|---|---|---|
| grok-4.7, 4.6, 4.5 | 150 / 172 / 208 / 312 / 500 | 50M / 53M / 60M / 74M / 100M |
| grok-4.3, grok-4.20-0309 | 37 / 50 / 75 / 125 / 208 | 10M / 15M / 25M / 45M / 85M |
| grok-4.20-multi-agent-0309 | 9 / 12 / 18 / 31 / 56 | 2.5M / 3.7M / 6.2M / 11M / 21M |
| grok-imagine-image (2.0) | 6 / 12 / 25 / 50 / 100 | not listed |
| grok-imagine-video (1.5, lite) | 10 / 20 / 39 / 79 / 158 | not listed |

- Exceeding limits returns 429. Retry with exponential backoff (docs example: 2^attempt s, max 5 attempts). Burst-sensitive because RPS is derived from RPM/48. [verified](https://docs.grok.com/developers/rate-limits)
- Check your tier and per-model limits on the Models page in the console. [verified](https://docs.grok.com/developers/rate-limits)
- Tier 0 is the default; a fresh hackathon team will likely sit at T0 with 150 RPS / 50M TPM on grok-4.7 (no tier upgrade without spend; check whether on-site credits count, unverified).

**Credits and teams (console.x.ai)** [verified](https://docs.grok.com/console/billing)
- Billing is per team; changes affect all team members. Default is **prepaid credits**; monthly invoiced billing is off and must be requested from sales@x.ai.
- Invoiced spending limit default **$0**: requests are rejected when prepaid credits run out.
- Free/promo credits are used first, then prepaid, then invoiced (if limit >$0). [unverified, search snippet](https://docs.x.ai/console/billing)
- Auto top-up: minimum $5, with trigger threshold and monthly cap.
- Promo code field exists on the API spend management page. Free/promo credit amounts and expiry are not stated on the fetched page.
- Refunds: prepaid purchases generally non-refundable, except where law requires it. [unverified, search snippet](https://docs.x.ai/console/billing)
- Management API exists for prepaid balance and top-ups. [unverified, search snippet](https://docs.x.ai/docs/management-api/billing)
- Pricing is in USD. [verified](https://docs.grok.com/docs/pricing)

**Data retention and privacy** [verified](https://docs.grok.com/developers/faq/security)
- Default: API inputs and outputs stored encrypted for 30 days for abuse auditing, then deleted. xAI states it does not train on API data without explicit permission.
- ZDR: team-level setting in Team Settings, applies to all keys on the team. Blocked while Files/Collections exist (delete first). Disables: stateful Responses API, Files API uploads, Collections, Batch API, deferred completions, stored image/video outputs, per-key request logging. Check the `x-zero-data-retention` response header.
- Safety: send `safety_identifier` per end user to attribute abuse per user rather than per key (added Sep 2026). [verified](https://docs.grok.com/developers/release-notes)
- Regions: default endpoint gives no processing-location guarantee. US endpoint covers request handling, inference, moderation, and retained data, but not Files, Collections, server-side tools, or the network path. [verified](https://docs.grok.com/developers/regions)
- EU: no EU API endpoint or residency statement found. Compliance page confirms SOC 2 Type 2 only; no GDPR statement. HIPAA via BAA request. For EU data residency, ask sales. [verified](https://docs.grok.com/developers/faq/security)

---

## 5. Gotchas, quirks, deprecations

| Item | Detail | Source |
|---|---|---|
| docs.x.ai redirects to docs.grok.com | All docs.x.ai URLs 301 to docs.grok.com. Bookmark the new host | [verified](https://docs.grok.com/docs/models) |
| Chat Completions deprecated | Recommended path is Responses | [verified](https://docs.grok.com/developers/model-capabilities/legacy/chat-completions) |
| Anthropic SDK compat deprecated | `/v1/messages` and `/v1/complete` fully deprecated | [verified](https://docs.grok.com/developers/rest-api-reference/inference/legacy) |
| Reasoning cannot be turned off | except grok-4.3 with `none`. `none` on others returns 400 | [verified](https://docs.grok.com/developers/model-capabilities/text/reasoning) |
| Long-context cliff at 200k | all tokens in request billed at 2x input/output | [verified](https://docs.grok.com/docs/pricing) |
| Reasoning requests timeout | Use timeout 3600 s (docs examples). xai-sdk default is 1620 s | [verified](https://docs.grok.com/developers/model-capabilities/text/streaming), [verified](https://github.com/xai-org/xai-sdk-python) |
| Encrypted reasoning team-scoped | Cross-team ciphertext silently ignored | [verified](https://docs.grok.com/developers/model-capabilities/text/reasoning) |
| ZDR kills statefulness | `previous_response_id` and Batch unavailable under ZDR | [verified](https://docs.grok.com/developers/faq/security) |
| `grok-build-0.1` EOL | 19 Nov 2026, not served | [verified](https://docs.grok.com/developers/release-notes) |
| `grok-voice-2.0` deprecated | use `grok-voice-3.0` or `grok-voice-latest` | [verified](https://docs.grok.com/developers/release-notes) |
| `grok-voice-transcribe-1.0` EOL | 2 Oct 2026, routes to 2.0 | [verified](https://docs.grok.com/developers/release-notes) |
| `grok-imagine-image-quality` retired | routes to `grok-imagine-image-2.0-low` from 2 Nov 2026 | [verified](https://docs.grok.com/developers/release-notes) |
| `grok-4.7-fast` not on API | Cursor and Grok Build only | [verified](https://docs.grok.com/docs/pricing) |
| US endpoint model limit | only grok-4.7 and grok-4.6; others 404 | [verified](https://docs.grok.com/developers/regions) |
| xai-sdk tool-call replay bug | fixed in 1.19.0; use >=1.21.0 | [verified](https://github.com/xai-org/xai-sdk-python/releases) |
| Batch not interactive | completes "typically within 24 h", best effort; signed media URLs expire after 1 h | [verified](https://docs.grok.com/developers/advanced-api-usage/batch-api) |
| Model page inconsistencies | grok-4.7 "Get model" example returns `"id": "latest"` | [verified](https://docs.grok.com/developers/rest-api-reference/inference/models) |
| Model name confusion | sources say both "xAI" and "SpaceXAI/SpaceXSI" | [verified](https://docs.grok.com/developers/quickstart) |

Blocked / not reached:
- https://docs.grok.com/docs/guides/migration returned 404.
- https://docs.grok.com/developers/deprecations returned 404. No consolidated deprecation page was found.
- https://x.ai/news returned 403 Forbidden. Could not read launch posts. Grok 4.7 date and features come from release notes and secondary sources.
- https://github.com/xai-org/xai-sdk-python/releases worked, but releases page earlier listed 1.17.0 as the oldest of the five shown; full changelog not read.

---

## 6. Fastest path to a working agent loop

### Python (official, from quickstart) [verified](https://docs.grok.com/developers/quickstart)

```python
import os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("XAI_API_KEY"), base_url="https://api.x.ai/v1")
response = client.responses.create(model="grok-4.7", input="Hello")
print(response.output_text)
```

### Python tool loop (composed from docs fragments: tool shape, `function_call_output`, `previous_response_id`) [inferred from verified fragments]

```python
import json, os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("XAI_API_KEY"), base_url="https://api.x.ai/v1")

tools = [{
    "type": "function",
    "name": "get_weather",
    "description": "Get weather for a city",
    "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
}]

def run_tool(name, args):
    if name == "get_weather":
        return {"city": args["city"], "temp_c": 7}
    return {"error": f"unknown tool {name}"}

resp = client.responses.create(model="grok-4.7", input="Weather in Vienna?", tools=tools)
for _ in range(8):  # hard step cap
    calls = [it for it in resp.output if it.type == "function_call"]  # type name [unverified]
    if not calls:
        break
    outputs = [{"type": "function_call_output", "call_id": c.call_id,
                "output": json.dumps(run_tool(c.name, json.loads(c.arguments)))} for c in calls]
    resp = client.responses.create(model="grok-4.7", previous_response_id=resp.id, input=outputs, tools=tools)
print(resp.output_text)
```

Confirmed fragments: `function_call_output` with `call_id` and string `output` plus `previous_response_id` [verified](https://docs.grok.com/developers/tools/function-calling); `previous_response_id` continuation [verified](https://docs.grok.com/developers/model-capabilities/text/generate-text). Item type name `function_call` and `.arguments` as JSON string are [unverified] (OpenAI-compatible convention).

### xAI Python SDK (streaming, from README) [verified](https://github.com/xai-org/xai-sdk-python)

```python
from xai_sdk import Client
from xai_sdk.chat import user

client = Client()  # reads XAI_API_KEY
chat = client.chat.create(model="grok-4.6")
chat.append(user("Hello"))
for response, chunk in chat.stream():
    print(chunk.content, end="", flush=True)
chat.append(response)
```

### TypeScript (official, from quickstart) [verified](https://docs.grok.com/developers/quickstart)

```ts
import OpenAI from 'openai';
const client = new OpenAI({ apiKey: process.env.XAI_API_KEY, baseURL: 'https://api.x.ai/v1' });
const response = await client.responses.create({ model: 'grok-4.7', input: 'Hello' });
console.log(response.output_text);
```

TS tool loop: same pattern as Python with the OpenAI JS SDK. Not verified against an official TS example; the Vercel AI SDK (`@ai-sdk/xai`, `generateText` with `stopWhen: stepCountIs(5)`) runs the loop for you [verified](https://docs.grok.com/developers/tools/function-calling).

---

## Sources checked (official)
- https://docs.grok.com/docs/models, https://docs.grok.com/docs/pricing, https://docs.grok.com/docs/models/grok-4.6, https://docs.grok.com/docs/models/grok-4.7
- https://docs.grok.com/developers/quickstart, https://docs.grok.com/developers/grok-4-7, https://docs.grok.com/developers/release-notes
- https://docs.grok.com/developers/model-capabilities/text/generate-text, .../text/reasoning, .../text/structured-outputs, .../text/streaming
- https://docs.grok.com/developers/tools/function-calling, https://docs.grok.com/developers/tools/web-search
- https://docs.grok.com/developers/rate-limits, https://docs.grok.com/developers/regions, https://docs.grok.com/developers/faq/security
- https://docs.grok.com/console/billing
- https://docs.grok.com/developers/advanced-api-usage/batch-api
- https://docs.grok.com/developers/rest-api-reference/inference/legacy, .../inference/models
- https://docs.grok.com/developers/model-capabilities/legacy/chat-completions
- https://docs.grok.com/developers/model-capabilities/images/generation
- https://github.com/xai-org/xai-sdk-python, https://pypi.org/project/xai-sdk/, https://github.com/xai-org/xai-sdk-python/releases
