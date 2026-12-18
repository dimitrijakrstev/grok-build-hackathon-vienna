"""The bridge's only connection to the board server (SPEC.md section 5, endpoints owned by Nikola).

- `POST {FACTORY_SERVER_URL}/api/runs`              register or update a `Run` (idempotent)
- `POST {FACTORY_SERVER_URL}/api/runs/{id}/events`  `list[RunEvent]` -> `{"accepted": int}`
- `WS   {FACTORY_SERVER_URL as ws}/ws/bridge/{id}`  server -> bridge `BridgeCommand` stream

`FACTORY_SERVER_URL` (default `http://localhost:8000`) and `FACTORY_TEAMMATE` come from the
environment, loaded from the repo's `.env` when present.
"""

from __future__ import annotations

from collections.abc import AsyncIterator

import httpx

from app.schemas import BridgeCommand, Run, RunEvent


def server_url() -> str:
    """`FACTORY_SERVER_URL` without a trailing slash; `http://localhost:8000` when unset."""
    raise NotImplementedError


def teammate() -> str | None:
    """`FACTORY_TEAMMATE`, or None when unset."""
    raise NotImplementedError


async def post_run(run: Run, *, client: httpx.AsyncClient | None = None) -> Run:
    """Register or update `run` on the server and return the server's copy.

    Safe to repeat (the bridge re-posts with new token and cost totals). Retries transient
    connection errors a bounded number of times, then raises. `client` is for tests.
    """
    raise NotImplementedError


async def post_events(run_id: str, events: list[RunEvent], *, client: httpx.AsyncClient | None = None) -> int:
    """Post `events` for `run_id`; return how many the server accepted as new.

    Safe to repeat: the server ignores duplicates by `(run_id, seq)`. Retries transient
    connection errors a bounded number of times, then raises. `client` is for tests.
    """
    raise NotImplementedError


async def bridge_ws(run_id: str, *, url: str | None = None) -> AsyncIterator[BridgeCommand]:
    """Yield each `BridgeCommand` the server sends for `run_id`, reconnecting after drops.

    Messages that don't parse as `BridgeCommand` are logged and skipped. Ends after a `stop`
    command (which is yielded first). `url` overrides the server URL (tests).
    """
    raise NotImplementedError
    yield  # pragma: no cover  (makes this an async generator)
