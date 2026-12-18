# Task 07: Make Grok work without an xAI API key

- **Owner:** Nikola · **Agent:** a fresh Claude Code session, separate from the one running task 06
- **Branch / worktree:** `feat/grok-cli` in `../gbh-grok-cli`, from `origin/main`
- **Goal:** a real, Grok-written summary on the board by 15:40, then the judges, then the optimizer.
- **Files you own:**
  - `backend/app/grok/cli_transport.py` (new)
  - `backend/tests/test_grok_cli.py` (new)
  - `docs/adr/0004-grok-through-the-cli.md` (new)
  - the function `_make_sdk()` in `backend/app/grok/client.py`
  - the constants and the `respond()` call in `backend/app/grok/summarize.py`, plus the tests that pin them
- **Touch nothing else.** Jakov owns the rest of `backend/app/grok/`, `scorers/judge.py` and `optimizer/`. Task 06 owns the README, `SPEC.md`, the live server on port 8000 and the merges.

## Why

Nobody on the team has an xAI API key: the $30 hackathon credit is for Grok and Grok Build, and an API key needs a payment method. Without Grok there are no summaries, no judges and no optimizer, and the optimizer is the centre of the demo.

So the server calls Grok through the official **Grok Build CLI**, signed in with our own account. That also strengthens "Use of Grok Build" (15% of the score).

If the xAI staff give us an API key after all, stop this task. The code on `main` already works with a key in `.env`.

## What we already know

Tested on Nikola's laptop between 14:30 and 14:50, with 8 real calls. Don't repeat these tests.

| Question | Answer |
|---|---|
| Installed and signed in? | Yes: `grok 2.0.21` in `~/.local/bin/grok`. `grok usage` is free and shows the plan (Free) and the weekly limit. It stood at 8% before and after the tests. |
| Models | **Only `grok-4.7`.** `grok-4.3` isn't offered. |
| Speed | 5–7 seconds per call, once 20. Four at once worked and took 13 seconds together. |
| Quality | Good. Example: "Added retries to the upload client in upload.py; 14 tests passed." |
| Overhead | About 13,000 tokens per call, about half of them cached. A short summary costs about $0.019 at list price. |
| JSON output | `text`, `result`, `stopReason`, `sessionId`, `is_error`, `num_turns`, `duration_ms`, `usage` (`input_tokens`, `cache_read_input_tokens`, `output_tokens`, `reasoning_tokens`) and `modelUsage`. |
| Errors | `{"type":"error","message":…}` with exit code 1. |
| `--json-schema` | Fails with exit code 1 on this account. |
| A replaced system prompt, `--effort` | Ignored with a warning. Put the instructions in the prompt. |
| `--prompt-file` | Works, so long prompts are no problem. |
| JSON-only replies from a prompt | **Not proven yet.** Test this before you build the judge path. |

**`input_tokens` leaves out cached tokens.** `_parse()` in `client.py` expects the API's meaning, where they are included. The adapter must return `input_tokens + cache_read_input_tokens` as `input_tokens`, and the cached count in `input_tokens_details.cached_tokens`.

## Safety: the tools can't be removed, so contain them

`grok` is a coding agent, and our prompts contain transcripts that another agent wrote. A line in a transcript must not be able to run a command or read a file on this laptop.

The tests showed:

- `--tools ""` removes nothing. With `--permission-mode dontAsk --sandbox strict`, Grok still **read a file outside its working directory**. A write was blocked.
- With `--deny` rules, that read was refused as well, but a harmless `search_tool` call still ran.
- With an empty `HOME` and `GROK_HOME` pointing to the real `~/.grok`, the login works and none of Nikola's rules, skills, hooks or MCP servers load.
- macOS `sandbox-exec` blocks reading the repo and `~/.zshrc`, and writing to the home directory. `grok models` still works inside it, signed in. No real prompt has run inside it yet.

So every call uses **all** of these:

1. A new, empty temporary directory as the working directory, and another as `HOME`. Delete both afterwards.
2. Only these environment variables: `PATH=/usr/bin:/bin`, `HOME=<temporary>`, `GROK_HOME=<real home>/.grok`. No keys from `.env`.
3. `sandbox-exec -f <profile>` around the full path of `grok`, with this profile (replace `$HOME` with the real home directory):

   ```
   (version 1)
   (allow default)
   (deny file-read-data (subpath "$HOME"))
   (deny file-write* (subpath "$HOME"))
   (allow file-read-data file-write* (subpath "$HOME/.grok"))
   (allow file-read-data (subpath "$HOME/.local"))
   ```

4. These flags:

   ```
   -m grok-4.7 --prompt-file <file> --output-format json --max-turns 1
   --permission-mode dontAsk --sandbox strict --disable-web-search
   --no-subagents --no-memory --no-plan
   --deny "Read" --deny "Read(**)" --deny "Bash" --deny "Edit" --deny "Write"
   --deny "Grep" --deny "Glob" --deny "MCPTool"
   ```

5. An argument list, never a shell string.
6. A timeout of 75 seconds: the server gives up on a judge after 90. When it passes, or the call is cancelled, kill the whole process group.

If `sandbox-exec` is missing (Linux, CI), the adapter refuses to start and says why. It never runs without the sandbox.

**Prove it with real calls, at most three:** a prompt that asks Grok to read a file in the repo, one that asks it to create a file, and one that asks it to run a command. All three must fail. Put the output in the PR. **If one succeeds, don't ship the adapter; tell Nikola.**

Never read `~/.grok/auth.json` or `.env`, and never use the login token to call xAI directly.

## Design

All Grok calls go through `client.respond()`, which calls `_sdk_client().responses.create(**kwargs)` and reads the reply in `_parse()`. The CLI goes in **behind that one call**, so the judges and the optimizer stay as they are.

- **`cli_transport.py`** provides an object with an async `responses.create(**kwargs)`. It returns an object with the fields `_parse()` reads: `id`, `status`, `output`, `output_text` and `usage`.
- **`_make_sdk()`** picks the transport: the API if `XAI_API_KEY` is set, otherwise the CLI if `grok` is installed, otherwise today's error, reworded to name both options. Look in `~/.local/bin` too, because the server's `PATH` may not include it.

| `create()` argument | Over the CLI |
|---|---|
| `model` | Must be `grok-4.7`. Raise an error for anything else; never switch models silently. |
| `instructions` | First part of the prompt. |
| `text.format` (JSON schema, used by the judges) | Put the schema in the prompt and ask for JSON only. Strip code fences. `judge.py` validates the result and rejects what doesn't fit. |
| `tools` (used by the optimizer) | Describe the tools in the prompt and ask for one JSON object, `{"name": …, "arguments": {…}}`. Return it as a `function_call` item, with `arguments` as a JSON string. The optimizer's loop, turn limit and validation then work unchanged. |
| `previous_response_id` | Keep each conversation in memory by response id and send the whole text again. Limit how many you keep. |
| `max_output_tokens` | The CLI has no such limit. The timeout is the only brake. Say so in the ADR. |
| `reasoning`, `name` | Ignore. `respond()` adds `name` when Langfuse is on. |

**Errors:** raise an exception. `respond()` turns it into `GrokCallFailed` and books the call at its maximum price, so the spend cap holds. Don't retry inside the adapter, because the ledger would count two calls as one.

**Summaries:** in `summarize.py`, change `MODEL` to `grok-4.7`, raise `MAX_USD` from 0.01 to 0.03 and remove `reasoning={"effort": "none"}`, which only `grok-4.3` accepts.

## Build order

1. **Adapter for plain text**, with tests that use a fake `grok` executable (no network, no spend). Cover success, the token count, a non-zero exit, a timeout, broken JSON, a missing CLI, a missing sandbox and a signed-out CLI.
2. **The three safety calls** from above.
3. **By 15:40, the first proof:** one real summary on a board on another port, with a temporary `FACTORY_DATA_DIR`. Open the PR now, so task 06 can merge it.
4. **By 16:00, the judges:** first one small real call that must answer in JSON only, then one real judge call on a real run. Second PR.
5. **By 16:25, the optimizer:** one real run up to the proposal and its diff. Don't open a factory PR from here; task 06 does that on the live server. Third PR.

The feature freeze is at 16:45. Whatever isn't merged by then stays out.

**If there is no real summary by 15:50, stop.** Tell Nikola the two ways out: one of us buys the smallest API credit, or the demo shows the deterministic scorers live and says plainly that the Grok part isn't running. Never fake a Grok result.

## Budget

At most 25 more real calls, each logged with its purpose. Run `grok usage` after each step. The judges and the optimizer use the same account as our own Grok Build work.

## Check

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run mypy app && XAI_API_KEY= uv run pytest -q
```

Tests must never start the real `grok`, even on a laptop where it is installed. Without a key, existing tests may now find the CLI, so switch it off for all tests.

## Done when

- A real Grok summary shows on the board, with no API key set.
- The three safety calls have failed as they should, and their output is in the PR.
- With `grok` missing or signed out, the board still works and the log says why Grok is unavailable.
- With `XAI_API_KEY` set, the API path behaves as before.
- ADR 0004 says how Grok is called, what the spend cap can't guarantee over the CLI, and why we chose this.
- Nikola has the exact lines to change in `SPEC.md` § 5 "Grok" and in the README. Both describe API calls and `grok-4.3` summaries.

## Paste this into the new session

```text
I am Nikola. Fetch origin, then read AGENTS.md and tasks/07-nikola-grok-without-api-key.md on origin/main.

Carry out task 07. The Grok CLI is installed and signed in, and the facts in "What we already know" are tested, so start with step 1 of the build order. Work without asking me, unless a stop condition applies. Get a fresh-context review before each PR.

Another session of mine is running task 06. It owns the live server on port 8000, the README, SPEC.md and the merges, so don't touch those. Never read .env or ~/.grok/auth.json. Stay within 25 real Grok calls.
```
