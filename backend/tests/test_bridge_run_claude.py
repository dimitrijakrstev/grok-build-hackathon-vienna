"""bridge.run driving a FAKE `claude -p` that speaks stream-json, against a mock server.

Nothing here spends money or touches the network: the fake is a small Python script in
tmp_path, the server is an `httpx.MockTransport`, and steering commands come from a queue.
The parsers and redaction are faked too, so these tests don't depend on their implementation.
"""

from __future__ import annotations

import asyncio
import json
import re
import sys
import textwrap
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from pathlib import Path

import httpx
import pytest

from app.schemas import BridgeCommand, EventKind, Harness, Run, RunEvent, RunMode, RunStatus
from bridge import redact
from bridge import run as bridge_run
from bridge.parsers import Usage, event_id

FAKE_KEY = "xai-" + "A" * 40

FAKE_CLAUDE = textwrap.dedent(
    r"""
    import json, os, subprocess, sys, time

    argv = sys.argv[1:]
    with open(os.environ["FAKE_ARGV_OUT"], "a") as out:
        out.write(json.dumps(argv) + "\n")

    def emit(obj):
        sys.stdout.write(json.dumps(obj) + "\n")
        sys.stdout.flush()

    def result(text, *, is_error=False, subtype="success"):
        usage = {"input_tokens": 100 * turns, "output_tokens": 10 * turns}
        emit({"type": "result", "subtype": subtype, "is_error": is_error, "result": text,
              "total_cost_usd": 0.01 * turns, "usage": usage, "session_id": "s1"})

    def say(text):
        emit({"type": "assistant", "message": {"content": [{"type": "text", "text": text}]}})

    def run_hook(tool_input):
        settings = json.load(open(argv[argv.index("--settings") + 1]))
        command = settings["hooks"]["PreToolUse"][0]["hooks"][0]["command"]
        payload = {"session_id": "s1", "cwd": os.getcwd(), "hook_event_name": "PreToolUse",
                   "tool_name": "Bash", "tool_input": tool_input}
        return subprocess.run(command, shell=True, input=json.dumps(payload), capture_output=True, text=True)

    turns = 0
    for raw in sys.stdin:
        message = json.loads(raw)
        assert message["type"] == "user" and message["message"]["role"] == "user", message
        text = message["message"]["content"]
        turns += 1
        if turns == 1:
            emit({"type": "system", "subtype": "init", "session_id": "s1", "model": "fake-model"})
        if "slow" in text:
            time.sleep(0.5)
        if "crash" in text:
            sys.stderr.write("Traceback: boom, key was " + os.environ["FAKE_KEY"] + "\n")
            sys.exit(3)
        if "ask" in text:
            say("I need a decision.")
            result("I need a decision.\nQUESTION: Which database?\nOPTIONS: sqlite | postgres")
        elif "block" in text:
            tool_input = {"command": "git commit --no-verify -m wip"}
            emit({"type": "assistant", "message": {"content": [
                {"type": "tool_use", "id": "t1", "name": "Bash", "input": tool_input}]}})
            hook = run_hook(tool_input)
            emit({"type": "user", "message": {"role": "user", "content": [
                {"type": "tool_result", "tool_use_id": "t1", "content": hook.stderr.strip(),
                 "is_error": hook.returncode == 2}]}})
            say("Blocked; stopping.")
            result("Blocked; stopping.")
        elif "fail" in text:
            result("API error", is_error=True, subtype="error_during_execution")
        else:
            say("done: " + text)
            result("done: " + text)
    sys.exit(0)
    """
)


# --- fakes for Agent A's parsers and redaction (they are stubs on this branch) ---


def fake_parse_line(line: str, run_id: str, seq_start: int) -> list[RunEvent]:
    data = json.loads(line)
    now = datetime.now(UTC)
    events: list[RunEvent] = []
    if data.get("type") == "assistant":
        for block in data["message"]["content"]:
            if block["type"] == "text":
                events.append(
                    RunEvent(id="x", run_id=run_id, seq=0, ts=now, kind="assistant", text=block["text"])
                )
            elif block["type"] == "tool_use":
                events.append(
                    RunEvent(
                        id="x",
                        run_id=run_id,
                        seq=0,
                        ts=now,
                        kind="tool_call",
                        tool=block["name"],
                        args=_fake_redact_args(block["input"]),
                    )
                )
    elif data.get("type") == "user":
        for block in data["message"]["content"]:
            events.append(
                RunEvent(id="x", run_id=run_id, seq=0, ts=now, kind="tool_result", text=block["content"])
            )
    # Number them like the real parsers: seq_start, seq_start + 1, ...
    return [
        e.model_copy(update={"seq": seq_start + i, "id": event_id(run_id, seq_start + i)})
        for i, e in enumerate(events)
    ]


def fake_parse_usage(line: str) -> Usage | None:
    data = json.loads(line)
    if data.get("type") != "result":
        return None
    usage = data["usage"]
    return Usage(
        tokens_in=usage["input_tokens"],
        tokens_out=usage["output_tokens"],
        cost_usd=data["total_cost_usd"],
        model="fake-model",
    )


def _fake_redact_text(text: str) -> str:
    return re.sub(r"xai-[A-Za-z0-9]{20,}", "[REDACTED:xai]", text)


def _fake_redact_args(args: dict[str, object]) -> dict[str, object]:
    return json.loads(_fake_redact_text(json.dumps(args)))


@pytest.fixture(autouse=True)
def _fakes(monkeypatch):
    monkeypatch.setattr(redact, "redact_text", _fake_redact_text)
    monkeypatch.setattr(redact, "redact_args", _fake_redact_args)
    monkeypatch.setattr(bridge_run, "STOP_GRACE_S", 0.5)
    monkeypatch.setattr(bridge_run, "CLOSE_GRACE_S", 2.0)
    monkeypatch.setattr(bridge_run, "KILL_GRACE_S", 1.0)


# --- a mock board server and a steering queue ---


class MockServer:
    def __init__(self) -> None:
        self.runs: list[Run] = []
        self.events: list[RunEvent] = []

    def handler(self, request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content)
        if request.url.path == "/api/runs":
            run = Run.model_validate(body)
            self.runs.append(run)
            if run.task_id is None:
                run = run.model_copy(update={"task_id": "task-card"})
            return httpx.Response(200, json=run.model_dump(mode="json"))
        events = [RunEvent.model_validate(e) for e in body]
        known = {e.seq for e in self.events}
        new = [e for e in events if e.seq not in known]
        self.events.extend(new)
        return httpx.Response(200, json={"accepted": len(new)})

    def kinds(self) -> list[str]:
        return [e.kind.value for e in self.events]

    def of(self, kind: EventKind) -> list[RunEvent]:
        return [e for e in self.events if e.kind is kind]


class Steering:
    def __init__(self) -> None:
        self.queue: asyncio.Queue[BridgeCommand] = asyncio.Queue()
        self.run_id: str | None = None

    async def commands(self, run_id: str) -> AsyncIterator[BridgeCommand]:
        self.run_id = run_id
        while True:
            command = await self.queue.get()
            yield command
            if command.type == "stop":
                return


async def _until(predicate, timeout: float = 10.0) -> None:
    deadline = asyncio.get_running_loop().time() + timeout
    while not predicate():
        if asyncio.get_running_loop().time() > deadline:
            raise AssertionError("timed out waiting for the bridge")
        await asyncio.sleep(0.02)


@pytest.fixture
def harness(tmp_path, monkeypatch):
    fake = tmp_path / "fake_claude.py"
    fake.write_text(FAKE_CLAUDE)
    argv_out = tmp_path / "argv.jsonl"
    monkeypatch.setenv("FAKE_ARGV_OUT", str(argv_out))
    monkeypatch.setenv("FAKE_KEY", FAKE_KEY)

    repo = tmp_path / "repo"
    (repo / "factory" / "agents" / "implementation").mkdir(parents=True)
    (repo / "factory" / "agents" / "implementation" / "agent.md").write_text(
        "---\nrole: implementation\nmodel: claude-opus-5-5\n---\n\n# Implementation agent\n\nRun the check.\n"
    )
    (repo / "factory" / "guardrails.yaml").write_text(
        "rules:\n"
        "  - {id: no-verify-bypass, tool: Bash, pattern: '--no-verify', message: Never skip git hooks.}\n"
    )

    class Harness_:
        server = MockServer()
        steering = Steering()
        scratch = tmp_path / "scratch"

        def __init__(self) -> None:
            self.scratch.mkdir()

        def argv(self) -> list[list[str]]:
            return [json.loads(line) for line in argv_out.read_text().splitlines()]

        def make(
            self, prompt: str, *, idle_timeout: float = 0.3, commands=True, **run_fields
        ) -> bridge_run.Bridge:
            instructions = bridge_run.build_instructions(repo)
            driver = bridge_run.ClaudeDriver(
                program=[sys.executable, str(fake)],
                cwd=repo,
                instructions=instructions,
                guardrails=repo / "factory" / "guardrails.yaml",
                scratch=self.scratch,
                permission_mode="acceptEdits",
                max_budget_usd=2.0,
                model=None,
            )
            run = bridge_run.new_run(
                harness=Harness.CLAUDE_CODE, teammate_id="dime", prompt=prompt, cwd=repo, **run_fields
            )
            http = httpx.AsyncClient(transport=httpx.MockTransport(self.server.handler))
            return bridge_run.Bridge(
                run,
                driver,
                prompt=prompt,
                parse_line=fake_parse_line,
                parse_usage=fake_parse_usage,
                sink=bridge_run.ServerSink(http),
                commands=self.steering.commands if commands else None,
                idle_timeout=idle_timeout,
            )

    return Harness_()


# --- tests ---


async def test_a_simple_run_streams_prompt_steps_and_done(harness):
    bridge = harness.make("say hello " + FAKE_KEY)
    code = await asyncio.wait_for(bridge.run(), 20)

    assert code == 0
    server = harness.server
    assert server.kinds() == ["prompt", "assistant", "done"]
    assert [e.seq for e in server.events] == [0, 1, 2]
    assert all(e.id == event_id(e.run_id, e.seq) for e in server.events)
    assert server.events[0].text == "say hello [REDACTED:xai]", "the bridge's own text is redacted"

    first, last = server.runs[0], server.runs[-1]
    assert re.fullmatch(r"cc-[0-9a-f]{12}", first.id)
    assert first.mode is RunMode.LIVE_BRIDGE and first.steerable and first.harness is Harness.CLAUDE_CODE
    assert first.status is RunStatus.RUNNING and first.teammate_id == "dime"
    assert first.title == "say hello [REDACTED:xai]"
    assert last.task_id == "task-card", "re-posts keep what the server assigned"
    assert (last.tokens_in, last.tokens_out, last.cost_usd, last.model) == (100, 10, 0.01, "fake-model")
    assert last.ended_at is not None and last.status is RunStatus.DONE


async def test_claude_is_started_with_the_verified_flags_and_the_factory_prompt(harness):
    await asyncio.wait_for(harness.make("hi").run(), 20)
    [argv] = harness.argv()

    assert argv[:6] == ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose"]
    assert argv[argv.index("--permission-mode") + 1] == "acceptEdits"
    assert argv[argv.index("--max-budget-usd") + 1] == "2.00"
    system = argv[argv.index("--append-system-prompt") + 1]
    assert "QUESTION: <" in system and "OPTIONS: " in system
    assert "# Implementation agent" in system and "Run the check." in system
    assert "role: implementation" not in system, "YAML front matter is stripped"
    settings = json.loads(Path(argv[argv.index("--settings") + 1]).read_text())
    [hook] = settings["hooks"]["PreToolUse"]
    assert hook["matcher"] == "*"
    assert hook["hooks"][0]["command"].endswith("guard_hook.py")


async def test_a_question_waits_for_the_answer_then_the_agent_continues(harness):
    bridge = harness.make("please ask me", idle_timeout=0.3)
    task = asyncio.create_task(bridge.run())
    server = harness.server
    await _until(lambda: server.of(EventKind.QUESTION))

    [question] = server.of(EventKind.QUESTION)
    assert question.text == "Which database?"
    assert question.args == {"options": ["sqlite", "postgres"]}
    await asyncio.sleep(0.5)  # longer than the idle timeout: a question waits for its answer
    assert not task.done()

    await harness.steering.queue.put(BridgeCommand(id="cmd-1", type="answer", text="sqlite", by="nikola"))
    assert await asyncio.wait_for(task, 20) == 0
    assert server.kinds() == ["prompt", "assistant", "question", "answer", "assistant", "done"]
    assert server.of(EventKind.ANSWER)[0].text == "sqlite"
    assert server.of(EventKind.ASSISTANT)[-1].text == "done: sqlite", "the answer reached claude's stdin"


async def test_a_secret_in_an_option_is_redacted(harness, monkeypatch):
    monkeypatch.setattr(bridge_run, "parse_question", lambda text: ("Which key?", [FAKE_KEY, "none"]))
    bridge = harness.make("ask", commands=False, idle_timeout=0.3)
    assert await asyncio.wait_for(bridge.run(), 20) == 0
    [question] = harness.server.of(EventKind.QUESTION)
    assert question.args == {"options": ["[REDACTED:xai]", "none"]}


async def test_a_follow_up_after_done_starts_another_turn(harness):
    bridge = harness.make("first", idle_timeout=1.0)
    task = asyncio.create_task(bridge.run())
    server = harness.server
    await _until(lambda: server.of(EventKind.DONE))
    await harness.steering.queue.put(BridgeCommand(id="cmd-2", type="follow_up", text="second", by="taskov"))
    assert await asyncio.wait_for(task, 20) == 0

    assert server.kinds() == ["prompt", "assistant", "done", "follow_up", "assistant", "done"]
    assert server.of(EventKind.ASSISTANT)[-1].text == "done: second"
    assert server.runs[-1].tokens_in == 200, "claude's totals are cumulative, so the last one wins"


async def test_a_guardrail_block_becomes_a_blocked_event(harness):
    await asyncio.wait_for(harness.make("try the block").run(), 20)
    server = harness.server

    assert server.kinds() == ["prompt", "tool_call", "blocked", "tool_result", "assistant", "done"]
    [blocked] = server.of(EventKind.BLOCKED)
    assert blocked.text == "no-verify-bypass: Never skip git hooks."
    # Same tool and args as the call it stopped, so the scorers can pair them ("prevented").
    [call] = server.of(EventKind.TOOL_CALL)
    assert (
        (blocked.tool, blocked.args)
        == (call.tool, call.args)
        == ("Bash", {"command": "git commit --no-verify -m wip"})
    )
    [result] = server.of(EventKind.TOOL_RESULT)
    assert "Blocked by factory guardrail no-verify-bypass" in (result.text or "")


async def test_a_crash_becomes_an_error_with_the_redacted_stderr_tail(harness):
    code = await asyncio.wait_for(harness.make("crash now").run(), 20)

    assert code == 1
    assert harness.server.kinds() == ["prompt", "error"]
    [error] = harness.server.of(EventKind.ERROR)
    assert "exited with code 3" in error.text
    assert "boom" in error.text and "[REDACTED:xai]" in error.text and FAKE_KEY not in error.text
    assert harness.server.runs[-1].status is RunStatus.FAILED


async def test_an_error_result_becomes_an_error_event(harness):
    code = await asyncio.wait_for(harness.make("fail please").run(), 20)
    assert code == 1
    assert harness.server.kinds() == ["prompt", "error"]
    assert "error_during_execution" in harness.server.of(EventKind.ERROR)[0].text


async def test_stop_from_the_board_ends_a_waiting_run(harness):
    bridge = harness.make("ask and wait")
    task = asyncio.create_task(bridge.run())
    await _until(lambda: harness.server.of(EventKind.QUESTION))
    await harness.steering.queue.put(BridgeCommand(id="cmd-3", type="stop", by="nikola"))

    assert await asyncio.wait_for(task, 20) == 0
    assert harness.server.kinds()[-1] == "done"
    assert "nikola" in (harness.server.of(EventKind.DONE)[-1].text or "")
    assert bridge.driver.returncode is not None, "no claude process is left behind"


async def test_ctrl_c_stops_the_agent_and_finishes_cleanly(harness):
    bridge = harness.make("slow ask")
    task = asyncio.create_task(bridge.run())
    await _until(lambda: harness.server.of(EventKind.PROMPT))
    bridge.request_stop("Ctrl-C in the terminal")

    assert await asyncio.wait_for(task, 20) == 0
    assert harness.server.kinds()[-1] == "done"
    assert bridge.driver.returncode is not None


async def test_without_a_command_source_a_question_times_out(harness):
    bridge = harness.make("ask", commands=False, idle_timeout=0.3)
    assert await asyncio.wait_for(bridge.run(), 20) == 0
    # The follow-up settles the question: the server ignores `done` while one is open.
    assert harness.server.kinds() == ["prompt", "assistant", "question", "follow_up", "done"]


async def test_a_missing_claude_binary_is_reported_as_an_error(harness, tmp_path):
    bridge = harness.make("hi")
    bridge.driver.program = [str(tmp_path / "no-such-claude")]
    assert await asyncio.wait_for(bridge.run(), 20) == 1
    assert harness.server.kinds() == ["prompt", "error"]
    assert "could not start" in harness.server.of(EventKind.ERROR)[0].text


async def test_a_parser_bug_never_stops_the_run(harness):
    bridge = harness.make("hi")

    def broken(line: str, run_id: str, seq_start: int) -> list[RunEvent]:
        raise NotImplementedError

    bridge.parse_line = broken
    assert await asyncio.wait_for(bridge.run(), 20) == 0
    assert harness.server.kinds() == ["prompt", "done"]


async def test_a_broken_steering_link_does_not_stop_the_run(harness):
    bridge = harness.make("hi")

    async def broken(run_id: str):
        raise RuntimeError("bad url")
        yield  # pragma: no cover

    bridge.commands = broken
    assert await asyncio.wait_for(bridge.run(), 20) == 0
    assert harness.server.kinds() == ["prompt", "assistant", "done"]


async def test_a_garbled_server_reply_drops_that_update_only(harness):
    real = harness.server.handler
    garbled = {"left": 1}

    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path.endswith("/events") and garbled["left"]:
            garbled["left"] -= 1
            real(request)
            return httpx.Response(200, text="<html>proxy</html>")
        return real(request)

    harness.server.handler = handler
    assert await asyncio.wait_for(harness.make("hi").run(), 20) == 0
    assert harness.server.kinds() == ["prompt", "assistant", "done"]


async def test_the_server_down_mid_run_does_not_lose_events(harness, monkeypatch):
    from bridge import client

    monkeypatch.setattr(client, "RETRY_DELAYS", (0.0,))
    monkeypatch.setattr(bridge_run, "SINK_RETRY_S", 0.05)
    down = {"left": 3}
    real = harness.server.handler

    def flaky(request: httpx.Request) -> httpx.Response:
        if request.url.path.endswith("/events") and down["left"] > 0:
            down["left"] -= 1
            raise httpx.ConnectError("wifi dropped", request=request)
        return real(request)

    harness.server.handler = flaky
    assert await asyncio.wait_for(harness.make("hi").run(), 20) == 0
    assert harness.server.kinds() == ["prompt", "assistant", "done"]


def test_build_instructions_without_agent_md_is_the_protocol_alone(tmp_path):
    assert bridge_run.build_instructions(tmp_path).strip() == bridge_run.QUESTION_PROTOCOL.strip()


@pytest.mark.parametrize(
    ("remote", "name"),
    [
        ("git@github.com:dimitrija/grok-build-hackathon-vienna.git", "dimitrija/grok-build-hackathon-vienna"),
        ("https://github.com/dimitrija/grok-build-hackathon-vienna", "dimitrija/grok-build-hackathon-vienna"),
        ("https://x-access-token:abc@github.com/o/r.git", "o/r"),
    ],
)
def test_repo_name_from_remote(remote, name):
    assert bridge_run.repo_name_from_remote(remote) == name
