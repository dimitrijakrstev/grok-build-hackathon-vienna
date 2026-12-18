#!/usr/bin/env -S uv run --project backend --no-sync python
"""Run ./scripts/preflight.py from the repo root on the server laptop."""

import argparse
import asyncio
import subprocess
import sys
from pathlib import Path

import httpx
from websockets.asyncio.client import connect

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.schemas import Snapshot, WsMessage  # noqa: E402


async def http_check(url, snapshot=False):
    async with httpx.AsyncClient(trust_env=False) as client:
        response = await client.get(url)
        if response.status_code != 200:
            return f"FAIL  HTTP {response.status_code}"
        if snapshot:
            return f"PASS  {Snapshot.model_validate_json(response.content).mode} snapshot"
        return "PASS  HTTP 200"


async def socket_check(backend):
    url = backend.replace("http", "ws", 1) + "/ws"
    async with connect(url, close_timeout=0.25, max_size=16 << 20) as ws:
        message = WsMessage.model_validate_json(await ws.recv())
        if message.type != "snapshot":
            return "FAIL  Expected snapshot first"
        return f"PASS  {Snapshot.model_validate(message.data).mode} snapshot"


async def github():
    result = await asyncio.to_thread(
        subprocess.run,
        ["gh", "auth", "status", "--hostname", "github.com", "--active"],
        capture_output=True,
        timeout=6,
        stdin=subprocess.DEVNULL,
    )
    return "FAIL  Run gh auth login" if result.returncode else "PASS  Signed in to github.com"


async def recording(path):
    if not path.exists():
        return "WARN  No recording yet"
    if not path.is_file() or not path.stat().st_size:
        return "FAIL  Missing or empty file"
    return f"PASS  Found {path.name}"


async def check(probe):
    try:
        async with asyncio.timeout(7):
            return await probe
    except (TimeoutError, subprocess.TimeoutExpired, httpx.TimeoutException):
        return "FAIL  Timed out"
    except FileNotFoundError:
        return "FAIL  Install GitHub CLI (gh)"
    except Exception as error:
        return f"FAIL  {type(error).__name__}"


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--backend", default="http://127.0.0.1:8000")
    parser.add_argument("--frontend", help="board URL; default: the backend's own / (one process)")
    parser.add_argument("--recording", type=Path, default=ROOT / "data/replay/demo.jsonl")
    args = parser.parse_args()
    backend = args.backend.rstrip("/")
    probes = {
        "Backend /api/snapshot": http_check(backend + "/api/snapshot", snapshot=True),
        "Board UI /": http_check(args.frontend or backend + "/"),
        "WebSocket /ws": socket_check(backend),
        "GitHub auth": github(),
        "Replay file": recording(args.recording),
    }
    results = await asyncio.gather(*(check(probe) for probe in probes.values()))
    print(f"{'Check':<23}Result")
    for label, result in zip(probes, results, strict=True):
        print(f"{label:<23}{result}")
    return int(any(result.startswith("FAIL") for result in results))


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
