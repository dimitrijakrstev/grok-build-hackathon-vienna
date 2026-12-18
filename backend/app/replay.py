"""Record the live WebSocket event stream to JSONL and play it back in Replay Mode.

Spec: SPEC.md sections 3 (item 12), 4 and 5; GLOSSARY.md ("Replay Mode").
"""

from __future__ import annotations

import asyncio
import json
import logging
import math
import time
from collections.abc import Awaitable, Callable
from datetime import UTC, datetime
from pathlib import Path
from typing import TextIO

from pydantic import Field, StrictFloat, StrictInt, ValidationError, field_validator

from app.schemas import (
    Cluster,
    Model,
    Proposal,
    Question,
    Run,
    RunEvent,
    RunMode,
    ScoreResult,
    Snapshot,
    StickyNote,
    Task,
    Teammate,
    WsMessage,
)

logger = logging.getLogger(__name__)


class ReplayError(RuntimeError):
    """Raised when a recording cannot be loaded; message names the file and line number."""


class RecordedStep(Model):
    t: float = Field(ge=0, allow_inf_nan=False)
    message: WsMessage

    @field_validator("t", mode="before")
    @classmethod
    def _reject_bool_t(cls, value: object) -> object:
        if isinstance(value, bool):
            raise ValueError("t must be a number, not bool")
        return value


class Recording(Model):
    snapshot: Snapshot
    events: list[RunEvent]
    steps: list[RecordedStep]


class _Header(Model):
    snapshot: Snapshot
    events: list[RunEvent]


class _SpendPayload(Model):
    grok_spend_usd: StrictInt | StrictFloat

    @field_validator("grok_spend_usd")
    @classmethod
    def _non_negative_finite(cls, value: int | float) -> float:
        if isinstance(value, bool) or not math.isfinite(value) or value < 0:
            raise ValueError("grok_spend_usd must be a finite number >= 0")
        return float(value)


_PAYLOAD_MODELS: dict[str, type[Model]] = {
    "presence": Teammate,
    "task": Task,
    "run": Run,
    "event": RunEvent,
    "question": Question,
    "note": StickyNote,
    "score": ScoreResult,
    "cluster": Cluster,
    "proposal": Proposal,
    "spend": _SpendPayload,
}


def _as_replay_run(run: Run) -> Run:
    return run.model_copy(update={"mode": RunMode.REPLAY, "steerable": False})


def _backup_existing(path: Path) -> Path | None:
    if not path.exists() or path.stat().st_size == 0:
        return None
    stamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%S.%fZ")
    candidate = path.with_name(f"{path.stem}.{stamp}{path.suffix}")
    counter = 1
    while candidate.exists():
        candidate = path.with_name(f"{path.stem}.{stamp}-{counter}{path.suffix}")
        counter += 1
    path.rename(candidate)
    return candidate


class Recorder:
    """Append-only JSONL recorder for a live session. Flushes every line."""

    def __init__(
        self,
        path: Path,
        snapshot: Snapshot,
        events: list[RunEvent],
        *,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._path = Path(path)
        self._clock = clock
        self._start = clock()
        self._closed = False

        header_line = _Header(snapshot=snapshot, events=events).model_dump_json()

        self._path.parent.mkdir(parents=True, exist_ok=True)
        _backup_existing(self._path)

        file_handle: TextIO = self._path.open("w", encoding="utf-8")
        try:
            file_handle.write(f"{header_line}\n")
            file_handle.flush()
        except Exception:
            file_handle.close()
            raise
        self._file: TextIO | None = file_handle

    def record(self, message: WsMessage) -> None:
        if self._closed or self._file is None:
            return
        step = RecordedStep(t=self._clock() - self._start, message=message)
        self._file.write(f"{step.model_dump_json()}\n")
        self._file.flush()

    def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        if self._file is not None:
            self._file.close()
            self._file = None

    def __enter__(self) -> Recorder:
        return self

    def __exit__(self, *_exc: object) -> None:
        self.close()


def load_recording(path: Path) -> Recording:
    """Parse and validate a JSONL recording, rewriting every run and snapshot to REPLAY."""
    path = Path(path)
    try:
        raw_bytes = path.read_bytes()
    except OSError as exc:
        raise ReplayError(f"{path}: {exc}") from exc

    raw_lines = raw_bytes.splitlines()
    if not raw_lines:
        raise ReplayError(f"{path}:1: recording file is empty")

    try:
        header_obj = json.loads(raw_lines[0].decode("utf-8"))
        header = _Header.model_validate(header_obj)
    except (UnicodeDecodeError, json.JSONDecodeError, ValidationError) as exc:
        raise ReplayError(f"{path}:1: invalid recording header: {exc}") from exc

    snapshot = header.snapshot.model_copy(
        update={
            "mode": "replay",
            "runs": [_as_replay_run(run) for run in header.snapshot.runs],
        }
    )

    steps: list[RecordedStep] = []
    prev_t: float | None = None
    last_line_no = len(raw_lines)

    for line_no, raw_line in enumerate(raw_lines[1:], start=2):
        try:
            step_obj = json.loads(raw_line.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            if line_no == last_line_no:
                logger.warning("Dropping truncated final line %s:%d: %s", path, line_no, exc)
                break
            raise ReplayError(f"{path}:{line_no}: invalid JSON: {exc}") from exc

        try:
            step = RecordedStep.model_validate(step_obj)
        except ValidationError as exc:
            raise ReplayError(f"{path}:{line_no}: invalid step: {exc}") from exc

        if prev_t is not None and step.t < prev_t:
            raise ReplayError(
                f"{path}:{line_no}: step timestamp t={step.t} goes backwards (previous {prev_t})"
            )

        msg_type = step.message.type
        if msg_type == "snapshot":
            raise ReplayError(f"{path}:{line_no}: step of type 'snapshot' is not allowed")

        payload_model = _PAYLOAD_MODELS[msg_type]
        try:
            payload = payload_model.model_validate(step.message.data)
        except ValidationError as exc:
            raise ReplayError(f"{path}:{line_no}: invalid {msg_type!r} payload: {exc}") from exc

        if isinstance(payload, Run):
            rewritten = _as_replay_run(payload)
            step = step.model_copy(
                update={
                    "message": step.message.model_copy(update={"data": rewritten.model_dump(mode="json")})
                }
            )

        prev_t = step.t
        steps.append(step)

    return Recording(snapshot=snapshot, events=header.events, steps=steps)


async def play(
    recording: Recording,
    publish: Callable[[WsMessage], None],
    *,
    speed: float = 1.0,
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    clock: Callable[[], float] = time.monotonic,
) -> None:
    """Publish recorded steps at original offsets divided by speed, without drift accumulation."""
    if isinstance(speed, bool) or not math.isfinite(speed) or speed <= 0:
        raise ValueError(f"speed must be a finite number > 0, got {speed!r}")

    start = clock()
    for step in recording.steps:
        target = start + (step.t / speed)
        delay = target - clock()
        if delay > 0:
            await sleep(delay)
        publish(step.message)
