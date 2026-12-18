# Start here (everyone, 5 minutes)

## 1. Get the repo ready

```bash
git clone https://github.com/dimitrijakrstev/grok-build-hackathon-vienna && cd grok-build-hackathon-vienna
# already cloned? →  git switch main && git pull
scripts/bootstrap.sh                 # git hooks: secrets scan, commit format, no commits to main
cp .env.example .env                 # fill XAI_API_KEY, LANGFUSE_*, FACTORY_TEAMMATE, FACTORY_SERVER_URL
brew install uv                      # if `uv` is missing (Python backend and bridge)
```

**Codex users only (Dime):** `mkdir -p .agents && ln -s ../.claude/skills .agents/skills` (don't commit it).

## 2. Open your file and hand it to your agent

| Who | File | Branch | Agent |
|---|---|---|---|
| Nikola | `tasks/06-nikola-integration.md` (task 01 is done, #3) | `feat/integration` | Claude Code |
| Nikola, second agent | `tasks/07-nikola-grok-without-api-key.md` | `feat/grok-cli` | Claude Code |
| Dime | `tasks/02-dime-bridge-and-scorers.md` | `feat/bridge` | Claude Code / Codex |
| Dime, second agent | `tasks/05-dime-astra-hardening.md` | one small branch per PR | Codex, GPT-6.3 Astra, high |
| Taskov | `tasks/03-taskov-board-ui.md` | `feat/board-ui` | Claude Code |
| Jakov | `tasks/04-jakov-grok-and-factory.md` | `feat/grok-factory` | Claude Code |

Each file ends with a **paste-ready prompt**. Start a fresh agent session in your own worktree and paste it:

```bash
git worktree add ../gbh-<branch-slug> -b <branch> origin/main && cd ../gbh-<branch-slug>
```

## 3. Rules that matter today

- **Your files only.** The ownership map is below. Need a change in someone else's file? Tell them; don't make it.
- **The contract is `backend/app/schemas.py`.** Only Nikola changes it, and he announces every change in the team chat.
- **Small PRs, early.** Push and open a PR as soon as your check passes; Nikola merges. Pull `main` after every merge you depend on.
- **Every Grok call goes through `backend/app/grok/client.py`** (spend cap). We have $30 of grok-4.7 credit per person; the shared server's cap is $10.
- **Label honestly.** LIVE, VIEW ONLY, REPLAY. Never fake a step.

## File ownership

| Path | Owner |
|---|---|
| `backend/app/schemas.py` | Nikola |
| `backend/app/grok/cli_transport.py`, `_make_sdk()` in `backend/app/grok/client.py`, `backend/tests/test_grok_cli.py`, `docs/adr/0004-*` | Nikola's second agent (task 07) |
| `backend/app/main.py`, `state.py`, `ws.py`, `routes/`, `factory_git.py`, `replay.py`, `backend/tests/test_server*.py`, `test_contract*.py`, `test_e2e*.py`, `test_properties*.py`, `docs/adr/0002-*`, `docs/adr/0003-*`, `LICENSE` | Dime's second agent (task 05) until the freeze |
| `backend/bridge/`, `backend/app/scorers/__init__.py`, `backend/app/scorers/deterministic.py`, `backend/tests/test_bridge*.py`, `backend/tests/test_deterministic*.py` | Dime |
| `frontend/`, `web/` | Taskov (one of them stays; see task 06) |
| `backend/app/grok/`, `backend/app/scorers/judge.py`, `backend/app/optimizer/`, `factory/`, `backend/tests/test_grok*.py`, `backend/tests/test_optimizer*.py` | Jakov |
| `README.md`, `docs/deliverables/`, `SPEC.md`, `HANDOFF*.md`, `tasks/`, `data/replay/`, `docs/adr/0001-*` | Nikola (Taskov edits the demo script) |
| `backend/pyproject.toml`, `uv.lock` | Nikola for runtime dependencies, task 05 for dev dependencies and test config; everyone else asks |

## Clock

13:40 start · **14:30 thin path** · **16:00 demo path** · 16:45 freeze · 17:00 replay recording · 17:15 backup video · 17:45 submit
