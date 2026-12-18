# Handoff

## Goal

Rehearse the [90-second demo](docs/deliverables/2026-12-18/demo-script.md) before the 16:45 freeze. Record the replay at 17:00, capture the backup video at 17:15 and submit by 17:45.

## Now (15:48 Vienna time)

- The shared server at `10.12.3.111:8000` served the API and WebSocket. The board at `:3000` returned HTTP 200. The root on `:8000` returned 404 during the rehearsal.
- Dime imported a real 69-event session. Live Claude Code run `cc-7cc43a3e42dc` asked a question, received the API answer, resumed and finished with a summary and all five scores. See the [runbook](docs/deliverables/2026-12-18/runbook.md).
- [PR #39](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/39) tested the sandboxed CLI on Nikola's Mac. The snapshot reports Grok results and estimated spend, not the selected transport. One judge call reported $0.065988 equivalent against a $0.05 reservation.
- The shared optimizer opened [PR #43](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/43). Its cluster contained one run by one teammate. The diff applied in a temporary copy. Its proposed Bash rule also blocked the public `.env.example` template in a matcher test.
- Dime's `feat/live-e2e-proof` builds on #40. It keeps existing YAML intact, rejects new rules that block the template and rejects truncated outer JSON in the judge and optimizer. These changes do not revise #43.

## Next

1. Nikola and Dime should resolve the [single-process rollout](https://github.com/dimitrijakrstev/grok-build-hackathon-vienna/pull/42) before changing the shared URL. With the launcher, run `./scripts/start.sh --build` and check the board, API and socket on 8000. Otherwise keep the two-process setup.
2. Check the server log for the CLI transport. Rehearse a browser answer on laptop 2 and a diff-line sticky note. Use a fresh run and check its ID.
3. Review the false positive in #43 before Apply. Use a reviewed proposal for the merge. Update the bridge checkout and verify a Claude Code block before claiming live prevention.
4. Use the actual cluster counts in the pitch. Keep a finished proposal ready. If another optimizer is drafting, follow it instead of starting another.
5. Follow the [recording instructions](docs/deliverables/2026-12-18/runbook.md). Read the take privately before committing it. Replay starts at server startup.

## Open questions

- Who will verify the second-browser answer and the merge on stage?
- The older UI branch was flagged for personal data. Keep it out of the demo pending the owner's review.

## Suggested skills

Use `tdd` for regressions, `unslop` for judge-facing copy and `handoff` after rehearsal.

## Pointers

[Plan](SPEC.md) · [Integration](tasks/06-nikola-integration.md) · [CLI limits](docs/adr/0004-grok-through-the-cli.md) · [Apply semantics](docs/adr/0003-factory-proposals.md)
