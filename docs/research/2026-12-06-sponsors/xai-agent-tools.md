# xAI agentic and multimodal capabilities: research for Grok Build Hackathon Vienna (18 Dec 2026)

Researched 2026-12-06. Scope: server-side tools, MCP, voice, vision and generation, files, computer use, cookbook.

Method: WebFetch on official pages. docs.x.ai redirects to docs.grok.com, and x.ai/news redirects to grok.com; both final URLs are linked below. Page text was rendered by a summarizing fetch, so spot-check exact quotes before they go on slides.
- [verified] = read on an official xAI docs, news, pricing or GitHub page.
- [unverified] = from search snippets, third-party pages, or conflicting sources.

## Key facts for the hackathon

- Built-in tools run on xAI servers inside one request. Pass `tools=[web_search(), x_search()]` and Grok searches and iterates without your own loop. Client-defined functions pause the run and return the call to your app. [verified](https://docs.grok.com/developers/tools/advanced-usage)
- Tool prices: web search $5/1k calls, X search $5/1k posts plus $10/1k profiles, code execution $5/1k calls, collections search $2.50/1k calls. Tokens are billed on top. [verified](https://docs.grok.com/developers/pricing)
- X search is the strongest live-data hook: keyword, semantic, user and thread search, with `from_date`/`to_date` (YYYY-MM-DD) and up to 20 handle filters. [verified](https://docs.grok.com/developers/tools/x-search)
- Voice Agent API (Speech to Speech): `wss://api.x.ai/v1/realtime?model=grok-voice-latest`. German is supported (`de`). Tools include web_search, x_search, file_search, mcp and function. Price conflict: $0.08/min on the pricing page vs $0.05/min in the Dec 2025 launch post. [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech), [verified](https://docs.grok.com/developers/pricing), [verified](https://grok.com/news/grok-voice-agent-api)
- Remote MCP servers work as tools (Streamable HTTP or SSE only) in the native SDK, the Responses API and the Speech to Speech API. No official xAI MCP server for general tools was found. xAI hosts a read-only docs MCP at docs.x.ai/api/mcp. [verified](https://docs.grok.com/developers/tools/remote-mcp), [verified](https://docs.grok.com/docs-mcp)
- Imagine: `grok-imagine-image-2.0` costs $0.04/image and `grok-imagine-video-1.5` costs $0.08/s. Video is async (POST to create, then GET to poll). xAI's comparison cites a 45 s median for an 8 s 720p clip. [verified](https://docs.grok.com/developers/pricing), [verified](https://docs.grok.com/developers/model-capabilities/imagine), [verified](https://grok.com/news/grok-imagine-api)
- No browser or desktop-control tool exists in the API. The closest thing is Grok Bot's persistent cloud computer (browser, CLI, files), where one Bot runs one computer-use task at a time. [verified](https://docs.grok.com/grok-bot/computer-and-apps)
- Rate limits: every team starts at Tier 0 and moves up by cumulative spend since 1 Jan 2026 ($50 reaches Tier 1). Exceeding a limit returns HTTP 429. Whether hackathon credits count toward tier spend is [unverified]. [verified](https://docs.grok.com/developers/rate-limits)
- Best-fit official examples: `topics-to-morning-briefing` (X + web search, spoken output, cost cap), `company-to-call-brief` (search plus app-hosted functions, live timeline), `voice-agent-phone` (Twilio). [verified](https://docs.grok.com/cookbook)

## 1. Server-side (built-in) agent tools

### Tool identifiers and pricing

| Tool | Identifier per API | Price (per docs.grok.com pricing) | Source |
|---|---|---|---|
| Web search | `web_search` (Responses/chat `"type": "web_search"`); `web_search()` (xAI SDK); `xai.tools.webSearch()` (AI SDK) | $5 / 1k calls | [verified](https://docs.grok.com/developers/tools/web-search), [verified](https://docs.grok.com/developers/pricing) |
| X search | `x_search` (`"type": "x_search"`); `xai.tools.xSearch()` (AI SDK) | $5 / 1k posts; $10 / 1k profiles | [verified](https://docs.grok.com/developers/tools/x-search), [verified](https://docs.grok.com/developers/pricing) |
| Code execution | `code_interpreter` (Responses); `code_execution()` (xAI SDK); `xai.tools.codeExecution()` (AI SDK) | $5 / 1k calls | [verified](https://docs.grok.com/developers/tools/code-execution), [verified](https://docs.grok.com/developers/pricing) |
| Collections search | `file_search` + `vector_store_ids` (Responses); `collections_search(collection_ids=[...])` (xAI SDK) | $2.50 / 1k calls | [verified](https://docs.grok.com/developers/tools/collections-search), [verified](https://docs.grok.com/developers/pricing) |
| Attachment search | `attachment_search` | $5 / 1k calls | [verified](https://docs.grok.com/developers/pricing); page itself is blocked (see section 9) |
| Image generation | `image_generation` (xAI SDK and Responses; not exposed in AI SDK) | Image API rates | [verified](https://docs.grok.com/developers/tools/image-generation) |
| Image understanding (inside web/X search) | `enable_image_understanding` (adds `view_image`) | Token-based, no invocation charge | [verified](https://docs.grok.com/developers/tools/web-search), [verified](https://docs.grok.com/developers/pricing) |
| Remote MCP | `{"type": "mcp", ...}` | Token-based, no invocation charge | [verified](https://docs.grok.com/developers/pricing) |

Pricing page date: no "as of" date is shown. The X search page states its pricing reference is "as of September 21, 2026" [verified](https://docs.grok.com/developers/tools/x-search).

Tool-enabling examples all use `grok-4.7`. The tools pages do not publish a per-tool model matrix [verified absence](https://docs.grok.com/developers/tools/overview).

### Web search parameters
- `allowed_domains` or `excluded_domains`, max 5 each; the two cannot be combined in one request [verified](https://docs.grok.com/developers/tools/web-search).
- `enable_image_understanding`, `enable_image_search` (image search is billed at the web search rate) [verified](https://docs.grok.com/developers/tools/web-search), [verified](https://docs.grok.com/developers/pricing).
- `user_location_country/city/region/timezone` in the xAI SDK (country is ISO 2-letter; timezone is IANA) [verified](https://docs.grok.com/developers/tools/web-search).
- No date filters are documented for web search [verified absence](https://docs.grok.com/developers/tools/web-search).
- No standalone "open page" tool is documented [verified absence](https://docs.grok.com/developers/tools/web-search).

### X search parameters and behavior
- Parameters: `allowed_x_handles` and `excluded_x_handles` (max 20 each, no `@`; cannot be combined); `from_date` and `to_date` (YYYY-MM-DD, from 00:00 UTC); `enable_image_understanding`; `enable_video_understanding` (X only) [verified](https://docs.grok.com/developers/tools/x-search).
- `to_date` is exclusive, so to search one day set it to the next day. Date and handle filters apply to keyword and semantic searches, not thread fetches [verified](https://docs.grok.com/developers/tools/x-search).
- The model calls `x_keyword_search`, `x_semantic_search`, `x_user_search` and `x_thread_fetch` on its own. Each call appears as a `custom_tool_call` item [verified](https://docs.grok.com/developers/tools/x-search).
- Usage fields: `x_search_calls`, `x_posts_fetched`, `x_users_fetched` under `usage.server_side_tool_usage_details`. Counts are not de-duplicated [verified](https://docs.grok.com/developers/tools/x-search).
- Billing counts every post returned, including parent and quoted posts [verified](https://docs.grok.com/developers/pricing). A broad search can cost more than the headline per-call price suggests.

### Code execution
- Python sandbox. NumPy, Pandas, Matplotlib and SciPy are named as available [verified](https://docs.grok.com/developers/tools/code-execution).
- The docs say "No access to external networks or file systems" in one section and "Limited file system access" in another. These conflict [verified](https://docs.grok.com/developers/tools/code-execution).
- No numeric timeout or memory cap is given [verified absence](https://docs.grok.com/developers/tools/code-execution).
- Context does not persist between requests, but the multi-turn examples carry state forward [verified](https://docs.grok.com/developers/tools/code-execution).

### Models and pricing (text)

| Model | Context | Input / cached / output per 1M (prompt ≥200k in parentheses) | Source |
|---|---|---|---|
| `grok-4.7` | 500k | $2.00 / $0.50 / $6.00 ($4.00 / $1.00 / $12.00) | [verified](https://docs.grok.com/developers/pricing), [verified](https://docs.grok.com/developers/models) |
| `grok-4.6` | 500k | same as 4.7 | [verified](https://docs.grok.com/developers/pricing) |
| `grok-4.5` | 500k | $2.00 / $0.30 / $6.00 ($4.00 / $0.60 / $12.00) | [verified](https://docs.grok.com/developers/pricing) |
| `grok-4.3` | 1M | $1.25 / $0.20 / $2.50 ($2.50 / $0.40 / $5.00) | [verified](https://docs.grok.com/developers/pricing) |

- Batch API: 20% off the text models above. Priority processing: 2x token rates [verified](https://docs.grok.com/developers/pricing).
- Grok 4.7 Fast is only for Cursor and Grok Build plans, not the public API [verified](https://docs.grok.com/developers/pricing).
- Grok 4.7 knowledge cutoff is May 2026 [verified](https://docs.grok.com/developers/models).

### Stateful conversations and the agent loop
- Remote state: set `store_messages=True` on the first call, then pass `previous_response_id` on follow-ups. The follow-up does not need the same tools [verified](https://docs.grok.com/developers/tools/advanced-usage).
- Zero-data-retention or no-storage: `use_encrypted_content=True` (OpenAI SDK: `include=["reasoning.encrypted_content"]`) and append `response.output` to the input list [verified](https://docs.grok.com/developers/tools/advanced-usage).
- The cookbook's CRM example uses `store: false` (the SDK default) and avoids `previous_response_id` [verified](https://docs.grok.com/cookbook/examples/company-to-call-brief.md).
- `max_turns` limits server-side tool turns per request. A client-side tool call resets the count [verified](https://docs.grok.com/developers/tools/advanced-usage).
- `include=["verbose_streaming"]` shows server-side tool calls live. In streams, `server_tool_call` events report each search [verified](https://docs.grok.com/developers/tools/advanced-usage).
- Advanced tool-use patterns are not supported in the Vercel AI SDK. Use the xAI SDK or OpenAI SDK [verified](https://docs.grok.com/developers/tools/advanced-usage).

## 2. MCP

### Config format (Responses API)

```json
{"type": "mcp", "server_url": "https://mcp.deepwiki.com/mcp", "server_label": "deepwiki"}
```
[verified](https://docs.grok.com/developers/tools/remote-mcp)

| Field | Required | Notes |
|---|---|---|
| `server_url` | yes | Streamable HTTP or SSE only |
| `server_label` | yes | Prefixes tool calls |
| `server_description` | no | |
| `allowed_tools` | no | Omit it and every server tool is injected into model context |
| `authorization` | no | Sets the Authorization header |
| `headers` | no | Extra request headers |

- Naming differs by SDK: xAI SDK uses `allowed_tool_names` and `extra_headers`; AI SDK uses camelCase via `xai.tools.mcpServer()` [verified](https://docs.grok.com/developers/tools/remote-mcp).
- `require_approval` and `connector_id` (OpenAI Responses fields) are not supported [verified](https://docs.grok.com/developers/tools/remote-mcp).
- The Speech to Speech API accepts an `mcp` tool type [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Pricing: token-based, no per-call charge [verified](https://docs.grok.com/developers/pricing).

### Official servers
- No `xai-org` repository is MCP-named among the 10 of 12 public repos visible on the org page [verified](https://github.com/xai-org). The two hidden repos were not seen.
- xAI-hosted docs MCP: `https://docs.x.ai/api/mcp` (Streamable HTTP, stateless). Tools: `list_doc_pages`, `get_doc_page(slug)`, `search_docs(query, max_results)`. It is documentation search only, not a product tool [verified](https://docs.grok.com/docs-mcp). The page never uses the word "official" [verified](https://docs.grok.com/docs-mcp).
- Connect in Grok Build: `grok mcp add --transport http xai-docs https://docs.x.ai/api/mcp` [verified](https://docs.grok.com/docs-mcp). The Grok Build overview page does not mention MCP [verified absence](https://docs.grok.com/build/overview). Treat the MCP-add command as [unverified] until tested on the CLI.
- Community wrappers (libraz/grok-mcp, merterbak/Grok-MCP, joemccann/xai-mcp-server) exist. These are third-party [unverified](https://github.com/libraz/grok-mcp).
- The cookbook's `database-over-mcp` serves a read-only SQLite database as an MCP server that Grok queries with SQL [verified](https://docs.grok.com/cookbook/examples/database-over-mcp.md). How that local server becomes a public `server_url` is [unverified].

## 3. Voice

### Speech to Speech / Voice Agent API
- Endpoint: `wss://api.x.ai/v1/realtime?model=grok-voice-latest`. Auth is a server-side Bearer key. Browsers use an ephemeral token in the subprotocol prefixed `xai-client-secret.` [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Models: `grok-voice-latest` (alias of `grok-voice-3.0`); `grok-voice-2.0` is deprecated. Pin a versioned name in production [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- `session.update` fields: `instructions`, `voice`, `reasoning.effort` (high/none), `turn_detection` (server_vad or null, `idle_timeout_ms`), `resumption.enabled`, `tools`, `audio.input/output` (format, transport), `audio.output.speed` (0.7–1.5), `replace` (spoken substitutions), `force_message` (scripted TTS lines) [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Voices: Ara, Eve, Leo (launch post) [verified](https://grok.com/news/grok-voice-agent-api); Rex and Sal (cookbook phone example) [verified](https://docs.grok.com/cookbook/examples/voice-agent-phone.md). Custom voices via a Custom Voices API [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Tools: `web_search`, `x_search`, `file_search` (needs a collection ID), `mcp`, and `function`. Only `function` calls return to the client; the rest run server-side [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Session resumption: history is dropped after 30 min of inactivity [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Concurrency: Tier 0 allows 10 concurrent voice sessions, rising to 200 at Tier 4 [verified](https://docs.grok.com/developers/rate-limits).

### Languages
- Docs list 20+ codes, including `de` (German), `en`, `fr`, `ja`, `es-MX`/`es-ES`, `pt-BR`/`pt-PT`. Spanish and Portuguese require a regional variant. Other languages work "with varying accuracy" [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Launch post says "dozens of languages" and that Grok can switch languages mid-conversation [verified](https://grok.com/news/grok-voice-agent-api).
- German quality is not benchmarked. The launch chart's German row shows 48.9% for both systems, with no label for which is Grok [verified](https://grok.com/news/grok-voice-agent-api). Do not cite it as evidence.

### Audio formats
- `audio/pcm` (linear16, default 24 kHz; also 8k/16k/22.05k/32k/44.1k/48k), `audio/pcmu` and `audio/pcma` (G.711, 8 kHz), `audio/opus` (24 kHz) [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- `transport`: `json` (base64, default) or `binary` [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).

### Latency
- xAI claims "average time-to-first-audio of less than 1 second" and "nearly 5 times faster than the closest competitor" [verified claim](https://grok.com/news/grok-voice-agent-api). Neither figure is measured on the docs page. The docs give tuning advice only: start WebSocket and mic in parallel, flush ~100 ms chunks, use 24 kHz PCM [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- The launch post also claims #1 on Big Bench Audio (independently verified by Artificial Analysis, per xAI) [verified claim](https://grok.com/news/grok-voice-agent-api).

### Pricing

| Item | Price | Source |
|---|---|---|
| Speech to Speech `grok-voice-3.0` (and 2.0) | $0.08/min; $0.004 per text input | [verified](https://docs.grok.com/developers/pricing) |
| Speech to Text | $0.10/hr (REST); $0.20/hr (streaming) | [verified](https://docs.grok.com/developers/pricing) |
| Text to Speech | $15.00 / 1M characters | [verified](https://docs.grok.com/developers/pricing) |
| Launch post | "$0.05 per minute of audio duration" | [verified](https://grok.com/news/grok-voice-agent-api), dated 17 Dec 2025 |

Conflict: $0.08 (current pricing page) vs $0.05 (launch post). Use $0.08 for budgeting until confirmed.

### SDK and integrations
- No dedicated voice SDK. Examples use Python `websockets` and Node `ws`. The OpenAI SDK works with `base_url="https://api.x.ai/v1"` [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Some OpenAI events are unsupported. `conversation.item.input_audio_transcription.updated` replaces the OpenAI delta event [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Official LiveKit plugin named in the launch post [verified](https://grok.com/news/grok-voice-agent-api). Not checked on GitHub.

### Telephony (SIP)
- Direct SIP number with `origin: "byo_trunk"`. SIP URI: `sip:{phone_number}@sip.voice.x.ai;transport=tls`. Auth by source-IP allowlist (`allowed_addresses`) or SIP digest credentials [verified](https://docs.grok.com/developers/model-capabilities/audio/voice-agent/sip).
- Incoming calls arrive as a signed `realtime.call.incoming` webhook. Open `wss://api.x.ai/v1/realtime?call_id=...`, then send `session.update` and `response.create` [verified](https://docs.grok.com/developers/model-capabilities/audio/voice-agent/sip).
- DTMF is SIP-only. Add `{"type": "function", "name": "send_dtmf"}` to tools to let the agent press keys [verified](https://docs.grok.com/developers/model-capabilities/audio/voice-agent/sip).
- Provisioning xAI-owned phone numbers via API is not supported per the page. Number list and delete endpoints are at `api.x.ai/v2/phone-numbers` [verified](https://docs.grok.com/developers/model-capabilities/audio/voice-agent/sip).
- A no-code Voice Agent Builder with a beta phone number exists per a search snippet [unverified](https://x.ai/news/grok-voice-agent-builder). Not fetched.

### Voice cookbook examples
- Twilio Media Streams to a Node server, which bridges to xAI Realtime over WebSocket. The page says μ-law is passed through with no conversion. Its session defaults say `audio/pcm` at 24 kHz, so confirm the format [verified](https://docs.grok.com/cookbook/examples/voice-agent-phone.md).
- The same example's setup section names Twilio credentials as env vars, but the config section says they live in the Twilio Console [verified](https://docs.grok.com/cookbook/examples/voice-agent-phone.md).
- Web, WebRTC, mobile (Swift/Kotlin) and live-interpreter variants are also listed [verified](https://docs.grok.com/cookbook).

## 4. Vision and generation

### Image understanding (input)
- Content type `input_image` with `image_url` (base64 data URL or public `https://` URL). Public URLs must download within 5 s [verified](https://docs.grok.com/developers/model-capabilities/images/understanding).
- JPEG, PNG, WebP, ICO. Max 25 MiB per image. Min 8 px per side and at least 512 total pixels. No fixed max image count [verified](https://docs.grok.com/developers/model-capabilities/images/understanding).
- The `detail` parameter appears in examples; its values and effect are not documented. Token cost per image is not documented [verified absence](https://docs.grok.com/developers/model-capabilities/images/understanding).
- The only model named with image input in the examples is `grok-4.7` [verified](https://docs.grok.com/developers/model-capabilities/images/understanding).

### Imagine models and pricing

| Model ID | Role | Price | Source |
|---|---|---|---|
| `grok-imagine-image` | image | $0.02 / image | [verified](https://docs.grok.com/developers/pricing) |
| `grok-imagine-image-2.0` | image (generation and editing) | $0.04 / image | [verified](https://docs.grok.com/developers/pricing), [verified](https://docs.grok.com/developers/model-capabilities/imagine) |
| `grok-imagine-video` | video editing | $0.050 / s | [verified](https://docs.grok.com/developers/pricing), [verified](https://docs.grok.com/developers/model-capabilities/imagine) |
| `grok-imagine-video-1.5` | generation, image-to-video, reference-to-video | $0.080 / s | [verified](https://docs.grok.com/developers/pricing), [verified](https://docs.grok.com/developers/model-capabilities/imagine) |
| `grok-imagine-video-1.5-lite` | video (capabilities not documented) | $0.020 / s | [verified](https://docs.grok.com/developers/pricing) |

### Endpoints and behavior
- Image gen: `POST https://api.x.ai/v1/images/generations`, up to 10 images per request; aspect ratio, resolution and format are configurable (allowed values not listed) [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- Image edit: `POST https://api.x.ai/v1/images/edits`, up to 5 reference images; input and output are both billed [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- Video: `POST https://api.x.ai/v1/videos/generations` returns a `request_id`. Poll `GET https://api.x.ai/v1/videos/{request_id}`. `status` is `done` (URL in `video.url`), `failed`, or `expired` [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- Video duration up to 15 s (examples use 12). Video extension continues from the last frame. Reference-to-video (1.5) takes up to 14 images and 3 voice references, and can pin first, last or mid frames [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- Stored files can be referenced by ID as inputs, and outputs can be saved to the Files API with a public URL [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- In-chat image tool: `image_generation` with `action` = `auto` | `generate` | `edit`. Output items have ids `ig_*` (generate) or `ie_*` (edit), with base64 `result` and no data-URL prefix [verified](https://docs.grok.com/developers/tools/image-generation).

### Latency and launch
- xAI's Imagine API launch is dated 28 Jan 2026 [verified](https://grok.com/news/grok-imagine-api).
- Median end-to-end time for an 8 s 720p video: Grok Imagine 45 s; Veo 3.1 Fast 68 s; Veo 3 73 s; Sora 2 108 s; Sora 2 Pro 236 s. Timing was done through each provider's API, per xAI's page [verified claim](https://grok.com/news/grok-imagine-api). Third-party benchmark, not independently checked.
- Per-second price in that comparison table is $0.07 for Grok Imagine. The pricing page lists $0.050/s for `grok-imagine-video`. Which model the table used is [unverified].

### Rate limits (imagine)
- Image: 6 / 12 / 25 / 50 / 100 RPS by tier. Video: 10 / 20 / 39 / 79 / 158 RPS. Increases go through sales@x.ai [verified](https://docs.grok.com/developers/rate-limits).

## 5. Files, collections, long context, computer use

### Long context
- `grok-4.7` and `grok-4.6`: 500k context. `grok-4.3`: 1M [verified](https://docs.grok.com/developers/models).
- Prompts ≥200k tokens are billed at roughly 2x for all tokens in the request [verified](https://docs.grok.com/developers/pricing).

### Collections
- Create in the console (console.x.ai) or SDK. Upload documents, then poll until processed. Credits are required to upload [verified](https://docs.grok.com/developers/files/collections).
- Max file size 100 MB. Any UTF-8 text file, plus PDF, HTML, Markdown, CSV and Office formats. Max files per collection is not stated [verified](https://docs.grok.com/developers/files/collections).
- Search: `collections_search` (xAI SDK) or `file_search` (Responses). The model writes its own queries with a `limit` of 3–20 [verified](https://docs.grok.com/developers/tools/collections-search).
- Pricing: storage $0.10 / GiB / day; download $0.20 / GiB; search $2.50 / 1k calls [verified](https://docs.grok.com/developers/pricing).

### Files API
- Storage $0.025 / GiB / day; download $0.20 / GiB [verified](https://docs.grok.com/developers/pricing).
- `attachment_search` at $5 / 1k calls [verified](https://docs.grok.com/developers/pricing). Its own page is blocked.

### Computer use and browser
- The API's built-in tools are web search, X search, code execution, collections search, image generation, plus image/video understanding. No browser or desktop tool is listed [verified](https://docs.grok.com/developers/tools/overview).
- Grok Bot: persistent cloud computer with a browser, command line and filesystem (`/workspace`). Browser sessions persist across tasks. Connected apps include Gmail, Notion and Slack. One Bot runs one computer-use task at a time, and several Bots can run in parallel. Plan tier and pricing are not stated [verified](https://docs.grok.com/grok-bot/computer-and-apps).
- Grok Build browser control: a "Browser Use" plugin installed from `/marketplace`, reported by AlphaSignal. The official Grok Build overview does not cover it [unverified](https://alphasignal.ai/news/xai-s-grok-build-gets-browser-control-to-debug-and-fix-apps), [verified absence](https://docs.grok.com/build/overview).
- Grok Build subscription requirement (SuperGrok or X Premium Plus) appears only in a search snippet [unverified]. The official page says you need a sign-in account or API key [verified](https://docs.grok.com/build/overview).
- Grok Build modes: interactive TUI (`grok`), headless (`grok -p "..."`, `--output-format streaming-json`), and ACP. Install: `curl -fsSL https://x.ai/cli/unified/install.sh | bash` [verified](https://docs.grok.com/build/overview).

## 6. Official cookbook, repos and showcase patterns

### Repos
- `xai-org/xai-cookbook`: 28 examples, "50 Commits", last-updated date not visible. Setup: `uv sync`, `cp .env.example .env` with `XAI_API_KEY`, `uv run jupyter notebook examples/`. TypeScript apps need Node 22.13+ and `npm install` / `npm start` [verified](https://github.com/xai-org/xai-cookbook).
- The cookbook README names npm package `@xai-official/sdk` for the TypeScript apps. The org lists `xai-sdk-ts` as the official TypeScript SDK. Confirm the package name before installing [verified](https://github.com/xai-org/xai-cookbook), [verified](https://github.com/xai-org).
- Other org repos (dates from the org page): `xai-sdk-python` (updated 30 Oct 2026), `xai-sdk-ts` (1 Dec 2026), `grok-build` (Rust coding agent harness, 29 Sep 2026), `grok-build-plugin-cc` (Claude Code plugin handing tasks to Grok Build CLI, 7 Nov 2026), `customer-education-workshops` (4 Dec 2026, flagged as examples) [verified](https://github.com/xai-org).
- The cookbook apps "aren't production-ready as-is" [verified](https://docs.grok.com/cookbook).

### Demo-relevant examples

| Example | Pattern | Tools / APIs | Source |
|---|---|---|---|
| `topics-to-morning-briefing` | Per-topic `grok-4.7` run; X search with a date window; dedupe via `memory.json`; spoken output; cost cap. Runs about $0.45 in the author's test; a run with nothing new costs about half. | `xSearch({from_date,to_date})`, `webSearch()`, `client.voice.speak()` | [verified](https://docs.grok.com/cookbook/examples/topics-to-morning-briefing.md) |
| `company-to-call-brief` | Web + X search, plus app-hosted CRM functions. The UI shows a two-lane timeline (xAI servers vs app). About $0.10 per run. | `webSearch()`, `xSearch()`, client functions, `server_tool_call` / `client_tool_call` events | [verified](https://docs.grok.com/cookbook/examples/company-to-call-brief.md) |
| `x-sentiment-tracker`, `x-post-fact-check`, `x-sentiment-analysis` | Live X posts, sentiment dashboards, claim checking with per-sentence sources | X search | [verified](https://docs.grok.com/cookbook) |
| `voice-agent-phone` | Phone number to Twilio to xAI Realtime | Voice API, μ-law | [verified](https://docs.grok.com/cookbook/examples/voice-agent-phone.md) |
| `refund-agent-human-approval` | Agent pauses for human approval, then resumes from a stored response | Stored responses | [verified](https://docs.grok.com/cookbook) |
| `database-over-mcp` | Read-only SQLite served as MCP; Grok queries with SQL | MCP | [verified](https://docs.grok.com/cookbook/examples/database-over-mcp.md) |
| `csv-to-answers` | Runs pandas in the sandbox, shows the code and a chart | Code execution | [verified](https://docs.grok.com/cookbook) |
| `storyboard-to-film`, `photo-to-time-lapse`, `product-video-ad` | Imagine pipelines: keyframes, image-to-video, narration | Imagine image and video | [verified](https://docs.grok.com/cookbook) |
| `bug-report-to-fix` | Reproduce bug with failing test, fix, rerun tests, check each command | Coding loop | [verified](https://docs.grok.com/cookbook) |

### Demo patterns (analysis, not sourced)
- A dated live search (today's X posts plus web) with a spoken result is the most visible combination. The morning-briefing example already does this.
- A visible tool timeline (server vs client calls) makes the agent look like it is working. The company brief uses this.
- A human-approval step before an action (refund example) reads well on stage.
- A running cost meter from `usage.cost_in_usd_ticks` (cost reported per request) supports a "cheap to run" story. Verified field name [verified](https://docs.grok.com/cookbook/examples/topics-to-morning-briefing.md).

## 7. Quirks, limits and failure modes

- Brand and domain drift: docs.x.ai 301s to docs.grok.com. Several docs pages and search snippets say "SpaceXSI" where the product name would be expected. Check exact wording before putting text on slides [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Model IDs differ across pages. Examples use `grok-4.7`; the Grok Build default model is unclear (search snippets say grok-4.6 or grok-4.5) [unverified].
- Web search: no date filters; allowed and excluded domain lists cannot be combined; max 5 each [verified](https://docs.grok.com/developers/tools/web-search).
- X search: `to_date` is exclusive; dates must be YYYY-MM-DD (datetimes are ignored); results vary because the model picks queries; usage counts are not de-duplicated [verified](https://docs.grok.com/developers/tools/x-search).
- Code execution: conflicting file-system statements; no numeric timeouts; no external network [verified](https://docs.grok.com/developers/tools/code-execution).
- Vision: `detail` values undocumented; 5 s fetch limit on image URLs; no per-image token cost [verified](https://docs.grok.com/developers/model-capabilities/images/understanding).
- Imagine: 15 s max video; output URL expiry not stated; `expired` status exists [verified](https://docs.grok.com/developers/model-capabilities/imagine).
- Voice: no SDK; OpenAI event-name differences; 30 min session resumption window; SIP DTMF is SIP-only; browser clients need an ephemeral token [verified](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech).
- Voice cookbook: conflicting audio defaults (μ-law pass-through vs PCM 24 kHz) and conflicting Twilio credential instructions [verified](https://docs.grok.com/cookbook/examples/voice-agent-phone.md).
- MCP: only Streamable HTTP/SSE (no stdio); no approval gate; without `allowed_tools` every server tool enters context [verified](https://docs.grok.com/developers/tools/remote-mcp).
- Rate limits: Tier 0 by default; 429 on overflow; RPS is derived from RPM/48; no per-RPM figures are published [verified](https://docs.grok.com/developers/rate-limits).
- Vercel AI SDK does not support advanced tool-use patterns; OpenAI or xAI SDK is needed for those [verified](https://docs.grok.com/developers/tools/advanced-usage).
- Cookbook apps are demos, not production code [verified](https://docs.grok.com/cookbook).

## 8. Open conflicts

| Topic | Conflict | Status |
|---|---|---|
| Voice price | $0.08/min (pricing page) vs $0.05/min (launch post, 17 Dec 2025) | Use $0.08; confirm in console |
| Imagine video price | $0.050/s (`grok-imagine-video`, pricing page) vs $0.07/s (comparison table, 28 Jan 2026) | [unverified] which model the table used |
| Languages | "dozens" (marketing) vs 20+ codes (docs) | Docs list is the reliable one |
| Grok Build default model | grok-4.6 vs grok-4.5 vs Grok 4.7 mention | [unverified] |
| TypeScript SDK package | `@xai-official/sdk` (cookbook README) vs `xai-sdk-ts` (org) | Confirm before install |
| Credits and tiers | Whether hackathon credits count toward Tier spend | [unverified] |

## 9. Blocked and not reached

- Blocked: `docs.grok.com/developers/tools/attachment-search` (404). Attachment search details are from the pricing page only.
- Blocked: `docs.grok.com/developers/voice` (404).
- Not reached: the Voice Agent Builder page (x.ai/voice, x.ai/news/grok-voice-agent-builder).
- Not reached: REST API reference (`/developers/rest-api-reference`) for phone-number registration request bodies and the full video params.
- Not reached: Grok Build browser-use plugin docs (no official page found; the claim rests on a news article).
- Not reached: the two hidden repos on github.com/xai-org (10 of 12 visible).
- Not verified: the Vercel AI SDK provider docs, community MCP wrappers, and the Grok Build subscription requirement. All came from search snippets or third-party sites.
