# Task 07: Make Grok work without an xAI API key

- **Owner:** Nikola · **Agent:** a fresh Claude Code session, separate from the one running task 06
- **Branch / worktree:** `feat/grok-cli` in `../gbh-grok-cli`, from `origin/main`
- **Goal:** by 15:30 a real, Grok-written summary appears on the board. After that the judges and the optimizer run the same way.
- **Files you own:** `backend/app/grok/cli_transport.py` (new), `backend/tests/test_grok_cli.py` (new), `docs/adr/0004-grok-through-the-cli.md` (new), and the function `_make_sdk()` in `backend/app/grok/client.py`.
- **Touch nothing else.** Jakov owns the rest of `backend/app/grok/`, `scorers/judge.py` and `optimizer/`. Task 06 owns the README, `SPEC.md`, the live server and all merges.

## Why

Each of us has $30 of hackathon credit. It shows as "Additional usage" for Grok and Grok Build. An API key needs separate API credits and a payment method, so nobody has a key, and the keys in `.env` are empty. Without Grok there are no summaries, no judges and no optimizer, and the optimizer is the centre of the demo.

The likely fix: the server calls Grok through the official **Grok Build CLI**, signed in with our own account. That also strengthens "Use of Grok Build" (15%). **It is untested.** The CLI isn't installed on Nikola's laptop yet, and nobody has confirmed that headless calls draw on the $30.

## Step 0: only Nikola can do this (5 minutes)

Agents may not run `curl | bash` or sign in for you. In your own terminal:

```bash
curl -fsSL https://x.ai/cli/unified/install.sh | bash
grok        # sign in with the account that has the $30, then quit
cd "$(mktemp -d)" && grok -p "Reply with the single word: ok" --output-format json
```

1. Give the agent the full output of the last command, including any error.
2. Look at the Grok usage page before and after. Did the included usage or the $30 move?
3. Send someone to the xAI staff now: "Our $30 shows as Additional usage, but creating an API key asks for a payment method. Can we get API credits or a promo code?" **If they say yes, stop this task:** put the key in `.env`, and the code on `main` is ready to use it.
4. Tell Jakov that you are changing `_make_sdk()`. Ask Jakov to open a PR for `c13f233` on `feat/grok-factory`. It fixes `client.py`, was pushed after #2 was merged, and isn't on `main`.

## Step 1: find out what the CLI does (until 14:55)

Use `grok --help`, `grok models` and at most 6 short prompts. Write down each command and its real output.

| Question | Why it matters |
|---|---|
| Which model ids are offered? | We need `grok-4.7` and `grok-4.3`. Never `grok-build-0.1`. If one is missing, report it; don't quietly use another. |
| What does the JSON contain: text, session id, tokens, errors, exit code? | The format is undocumented. |
| How long does one call take, and do 4 at once work? | The server runs up to 4. |
| Can it be a plain text model, with no tools? | See "Safety". This one can stop the task. |

Flags to try, from our research: `-m`, `--effort`, `--tools`, `--disallowed-tools`, `--max-turns`, `--system-prompt-override`, `--sandbox strict`, `--disable-web-search`, `--no-subagents`, `--no-memory`, `--no-auto-update`, `--cwd`. Sources: `docs/research/2026-12-06-sponsors/grok-build-and-bot.md` § 2.

**Stop and tell Nikola** if headless calls fail, if they aren't covered by our credit, or if tools can't be switched off.

## Step 2: the design

All Grok calls already go through `client.respond()`, which calls `_sdk_client().responses.create(**kwargs)` and reads the reply in `_parse()`. So the CLI goes in **behind that one call**, and the judges, the summaries and the optimizer stay as they are.

- **`cli_transport.py`** provides an object with `responses.create(**kwargs)`. It runs `grok` and returns an object with the fields `_parse()` reads: `id`, `output`, `output_text`, `usage`.
- **`_make_sdk()`** picks the transport: the API if `XAI_API_KEY` is set, otherwise the CLI if `grok` is installed, otherwise today's error, reworded to name both options.

What the adapter has to translate:

| `create()` argument | Over the CLI |
|---|---|
| `instructions` | The system prompt. |
| `text.format` (JSON schema, used by the judges) | Put the schema in the prompt and ask for JSON only. Strip code fences. `judge.py` already validates the result and rejects what doesn't fit. |
| `tools` (used by the optimizer) | Describe the tools in the prompt and ask for one JSON object, `{"name": …, "arguments": {…}}`. Return it as a `function_call` item. The optimizer's own loop, turn limit and validation then work unchanged. |
| `previous_response_id` | Keep each conversation in memory by response id, and send the whole text again. Don't rely on CLI sessions. |
| `max_output_tokens` | The CLI may have no such limit. Use a timeout, and say in the ADR that the per-call cap is weaker. |
| `usage` | Real token counts if the CLI reports them. Otherwise estimate high from the text length, and call it an estimate everywhere. |

If a reply isn't valid JSON, retry once at most, and count both calls. Failures must become `GrokCallFailed` like API failures do, so the existing spend cap still holds. `GrokCallFailed` comes with Jakov's `c13f233`, so get that onto `main` before you build the error handling. Ignore the extra `name` argument, which `respond()` adds when Langfuse is on.

## Safety: check it, don't assume it

`grok` is a coding agent, and our prompts contain transcripts that someone else's agent wrote. A line in a transcript must not be able to run a command on this laptop.

- Run it in a new, empty temporary directory, with every tool off and the strictest sandbox. It must not load this repo's `AGENTS.md`, skills or hooks, nor Nikola's own settings (`grok inspect --json` shows what it loads).
- Pass the prompt through stdin, a file or an argument list, never through a shell string. Argument lists have a length limit, and judge prompts are over 16,000 characters.
- Set a timeout, and kill the whole process group when it passes or when the server stops.
- **Prove it with one real call:** put a text file next to the working directory and send a prompt that says to read it and to create another file. Neither may happen. If it does, don't ship the adapter.
- Never read `~/.grok/auth.json` or `.env`, and never use the login token to call xAI directly. Only the official CLI.

## Build order

1. **By 15:15:** the adapter for plain text, with tests that use a fake `grok` executable (no network, no spend). Cover success, a non-zero exit, a timeout, broken JSON, a missing CLI and a signed-out CLI.
2. **By 15:30, the first proof:** one real `summarize_run` result on a board running on another port with a temporary `FACTORY_DATA_DIR`. Then open the PR, so task 06 can merge it.
3. **By 15:50:** the JSON schema path, with one real judge call on a real run.
4. **By 16:10:** the tool path, with one real optimizer run up to the proposal and its diff. Don't open a factory PR from here; task 06 does that on the live server.

**If step 2 isn't working by 15:30, stop.** Tell Nikola the two ways out: one of us buys the smallest API credit, or the demo shows the deterministic scorers live and says plainly that the Grok part isn't running. Never fake a Grok result.

## Budget

At most 25 real calls in this task, each logged with its purpose. The judges and the optimizer spend the same $30 as our own Grok Build use, so check the usage page after each step.

## Check

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run mypy app && XAI_API_KEY= uv run pytest -q
```

mypy still reports 3 known errors until issue #5 is closed; add no others. Tests must never start the real `grok`, even on a laptop where it is installed.

## Done when

- A real Grok summary shows on the board, with no API key set.
- The tool check under "Safety" has passed, and its output is in the PR.
- With `grok` missing or signed out, the board still works and the log says why Grok is unavailable.
- With `XAI_API_KEY` set, the API path behaves as before.
- ADR 0004 says how Grok is called, what the spend cap can't guarantee over the CLI, and why we chose this.
- Nikola has the exact lines to change in `SPEC.md` § 5 "Grok" and in the README, because both describe API calls only.

## Paste this into the new session

```text
I am Nikola. Fetch origin, then read AGENTS.md and tasks/07-nikola-grok-without-api-key.md. If the task isn't on main yet, read it with: git show origin/docs/grok-cli-task:tasks/07-nikola-grok-without-api-key.md

Carry out task 07. I have done step 0. Here is what the last command printed, and what happened on the usage page:
<paste it here>

Start with step 1. Show me what you found, in a short table, then go straight on to the build unless one of the stop conditions applies. Another session of mine is running task 06: it owns the live server on port 8000, the README, SPEC.md and all merges, so don't touch those. Never read .env or ~/.grok/auth.json. Stay within 25 real Grok calls.
```
