# Imploa Factory (rough draft)

First UI draft for the Grok Build Hackathon Vienna. Screens follow the Warp "software factory" references, styled like imploa.ai. Everything runs on fictional mock data; no backend or Grok calls yet.

## Run it

Needs Node 20.19+ (22 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
```

`npm run build` type-checks and builds to `dist/`.

## Where things are

- `src/api/store.ts` – the only file pages talk to. Mock data plus a simulated live feed. Replace the action bodies with fetch calls when the backend exists.
- `src/api/seed.ts` – fictional people, tasks, runs, scorers, proposals, benchmarks, factory files.
- `src/api/types.ts` – data shapes the backend should return.
- `src/pages/` – one file per screen group.
- `src/styles/app.css` – Imploa tokens (Instrument Sans, #f4f4f5 canvas, #1a1c21 ink, pill buttons) and all styles.

## Screens

Live board (home), Pipeline, Runs, Run detail, Dashboard (Productivity / Spending / Scorers), Agents and agent settings, Automations, Scorers and scorer detail, Self-improvement with PR preview, Benchmarks (suites, runs, results), Factory definition, Ask the board, Inbox, MCPs and apps, Secrets, Integrations, Users, Settings. Ctrl+K opens search.
