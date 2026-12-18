# Stage runbook (2026-12-18)

Preflighted against `main` (`3ff9c6f`) on `127.0.0.1:8010` with empty API keys (zero paid calls). Live port `8000`, real PR creation/merge, and `cloudflared` were not run.

## Commands

### Start or restart the live server (not run on port 8000)

```bash
kill $(lsof -tiTCP:8000 -sTCP:LISTEN)
cd backend && nohup uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../logs/server.log 2>&1 &
curl -sf http://127.0.0.1:8000/api/snapshot | head -c 200
echo "http://$(ipconfig getifaddr en0):8000"   # ran ipconfig only: 10.12.3.111
```

### Start an isolated preflight server with recording (ran)

```bash
TMP=$(mktemp -d)
cd backend && XAI_API_KEY= LANGFUSE_PUBLIC_KEY= LANGFUSE_SECRET_KEY= \
  FACTORY_DATA_DIR="$TMP/data" FACTORY_RECORD="$TMP/demo.jsonl" \
  uv run uvicorn app.main:app --host 127.0.0.1 --port 8010
```

`load_dotenv` uses `override=False`, so empty env vars block `.env` keys from loading.

### Record the stage replay (port 8000 command not run; recording path verified on 8010)

```bash
kill $(lsof -tiTCP:8000 -sTCP:LISTEN)
cd backend && FACTORY_RECORD=data/replay/demo.jsonl \
  nohup uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../logs/server.log 2>&1 &
```

Relative `FACTORY_RECORD` paths resolve under repo root; an existing non-empty file is rotated to `demo.<timestamp>.jsonl` (gitignored). Stop the server and unset `FACTORY_RECORD` after one clean take.

### Check the recording for secrets and personal data before committing

```bash
grep -nEi '(xai-|sk-|ghp_|gho_|github_pat_|pk-lf-|sk-lf-|BEGIN .*PRIVATE KEY|Bearer |/Users/|@[a-z0-9.-]+\.[a-z]{2,})' data/replay/demo.jsonl
uvx pre-commit run --files data/replay/demo.jsonl
```

The `grep` command ran on the 30-line preflight recording (0 hits). `uvx pre-commit run --files` runs `gitleaks`, `detect-private-key`, and size checks (not run on `demo.jsonl`; read the file by eye before committing).

### Replay Mode (ran on 8010; stage port 8000 command not run)

```bash
# Ran (local check):
cd backend && XAI_API_KEY= LANGFUSE_PUBLIC_KEY= LANGFUSE_SECRET_KEY= FACTORY_MODE=replay \
  uv run uvicorn app.main:app --host 127.0.0.1 --port 8010
# Stage (not run):
cd backend && FACTORY_MODE=replay nohup uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 > ../logs/server.log 2>&1 &
```

`FACTORY_MODE=replay` always reads `data/replay/demo.jsonl` (no path override) and begins emitting recorded steps immediately at server startup. Start it right before going on stage. Every run is rewritten to `mode="replay"`, `steerable=false`, and all 10 REST write endpoints return `409 Conflict`.

### Tunnel fallback (not run; `cloudflared` 2026.12.2 confirmed installed)

```bash
cloudflared tunnel --url http://localhost:8000
```

The server has no auth. Stop the tunnel immediately after the demo.

## Demo-script status (on `3ff9c6f`)

Sync latency to browser 2 across 11 updates: `1.01 ms` min, `1.47 ms` median, `31.11 ms` max (target `< 1000 ms`).

| Row | Status |
|---|---|
| `0:00–0:12` Board, 4 teammates, live cards | **Server works** (snapshot, tasks, runs, presence, WS sync); **needs the bridge**, **needs the UI**, **needs a Grok key** (summaries). |
| `0:12–0:30` `needs input`, quick reply from laptop 2, resumes | **Server works** (both browsers see question in 1.5 ms; answer sends `BridgeCommand` in 1.2 ms and flips card to `in_progress`; follow-up 1.1 ms); **needs the bridge**, **needs the UI**. |
| `0:30–0:42` Sticky note on diff line, never sent to agent | **Server works** (`task`, `run_step`, `diff_line` notes + `seen` sync in 1.0–1.2 ms; 0 messages sent to bridge); **needs the UI**. |
| `0:42–1:05` Scorers cluster + `Run optimizer` -> real PR | **Needs scorers** (`POST /api/runs/{id}/score` returns 503; `POST /api/optimizer/run` returns 409 without failing scores), **needs a Grok key** (with a failing score and no key, proposal fails with `XAI_API_KEY is not set`), **needs the UI**. |
| `1:05–1:20` `Approve & Apply` merges PR; next agent `prevented` | **Server works** (`blocked` event ingests and syncs in 1.8 ms; GitHub preconditions pass read-only); **needs the bridge** (`guard_hook.py`), **needs the UI**, **needs a Grok key** (live PR merge not run). |
| `1:20–1:30` One number: runs scored, failures, `$` wasted | **Needs scorers**, **needs the bridge**, **needs the UI**, **needs a Grok key**. |

## GitHub preconditions for the first factory PR (read-only)

- Checked on `dimitrijakrstev/grok-build-hackathon-vienna` and the main checkout: `origin` is GitHub HTTPS, `gh` is logged in as `nmeskovski` (`repo` scope, `permissions.push=true`), `allow_squash_merge=true`, `main` is unprotected (`protected=false`, rulesets `[]`), and the main checkout is clean on `main` (`user.name`/`user.email` set, `.git/hooks/pre-commit` installed, `.env` exists).
- Not verified without writing: non-interactive HTTPS push (`osxkeychain` with `GIT_TERMINAL_PROMPT=0`) and live PR create/merge/sync.
- Will fail before `factory_git.py` runs until `app.scorers.score_run` lands and the port-8000 server runs with `XAI_API_KEY` loaded.

## Top risks

1. **Scorers, bridge, and UI not on `main` (`3ff9c6f`).** Without `app.scorers.score_run`, scoring returns `503` and optimizer returns `409`; without bridge and UI, nothing reaches the board.
2. **Port-8000 server started without `.env`.** Restart it after `.env` is populated or summaries, judges, and optimizer fail with `XAI_API_KEY is not set`.
3. **Replay timing.** `FACTORY_MODE=replay` starts playback on server boot, not browser connect; starting early leaves the recording already finished on stage.
4. **Main checkout drift during `Approve & Apply`.** Uncommitted edits in `factory/` or diverged local `main` cause `LocalSyncFailed` (`502`): PR merges on GitHub, local `factory/` stays stale.
5. **Known server issues `#8` and `#9`.** Not hit on the happy path; an `error` during an open question (`#8`) or relinking a live run via `PATCH /api/tasks/{id}` (`#9`) can hide `needs_input`.
