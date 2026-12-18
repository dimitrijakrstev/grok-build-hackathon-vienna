"""A live run owns the status of its linked card."""

import pytest

from tests.test_server import (
    NOW,
    ask,
    backfill_body,
    event_body,
    ok,
    post_events,
    run_body,
    server,
    snapshot,
    statuses,
)


def test_error_preserves_the_question_until_answered(tmp_path):
    with server(tmp_path) as http:
        question = ask(http)
        post_events(http, event_body(2, "error"), event_body(3, "done"))
        assert statuses(http) == ("needs_input", "needs_input")
        ok(http.post("/api/runs", json=run_body(status="failed", ended_at=NOW)))
        assert statuses(http) == ("needs_input", "needs_input")

    with server(tmp_path) as http:
        assert statuses(http) == ("needs_input", "needs_input")
        assert snapshot(http).runs[0].ended_at is None
        assert [e["kind"] for e in ok(http.get("/api/runs/r1/events"))] == ["question", "error", "done"]
        ok(http.post(f"/api/questions/{question}/answer", json={"answer": "9000", "by": "dime"}))
        assert statuses(http) == ("running", "in_progress")
        post_events(http, event_body(4, "error"))
        assert statuses(http) == ("failed", "in_progress")


@pytest.mark.parametrize(
    ("kind", "expected"),
    [("assistant", "in_progress"), ("question", "needs_input"), ("done", "done"), ("error", "in_progress")],
)
def test_link_and_move_follow_the_run_but_allow_reassignment(tmp_path, kind, expected):
    with server(tmp_path) as http:
        ok(http.post("/api/runs", json=run_body()))
        post_events(http, event_body(1, kind))
        current = snapshot(http).tasks[0]
        moved = ok(http.patch(f"/api/tasks/{current.id}", json={"status": "up_next", "assignee_id": "jakov"}))
        assert (moved["status"], moved["assignee_id"]) == (expected, "jakov")
        task = ok(http.post("/api/tasks", json={"title": "Destination"}))
        path = f"/api/tasks/{task['id']}"
        assert ok(http.patch(path, json={"run_id": "r1"}))["status"] == expected
        assert statuses(http)[1] == expected
        assert ok(http.patch(path, json={"run_id": None, "status": "done"}))["status"] == "done"


def test_relink_moves_open_questions_without_a_second_waiting_card(tmp_path):
    with server(tmp_path) as http:
        question = ask(http)
        target = ok(http.post("/api/tasks", json={"title": "New card"}))["id"]
        ok(http.patch(f"/api/tasks/{target}", json={"run_id": "r1", "status": "done"}))
        state = snapshot(http)
        assert [t.id for t in state.tasks if t.status == "needs_input"] == [target]
        assert state.questions[0].task_id == target
        ok(http.post(f"/api/questions/{question}/answer", json={"answer": "9000", "by": "dime"}))
        assert statuses(http) == ("running", "in_progress")


def test_view_only_card_can_still_move(tmp_path):
    with server(tmp_path) as http:
        task = ok(http.post("/api/tasks", json={"title": "Imported"}))
        ok(http.post("/api/runs", json=backfill_body(task_id=task["id"])))
        assert ok(http.patch(f"/api/tasks/{task['id']}", json={"status": "up_next"}))["status"] == "up_next"


def test_bridge_usage_updates_cannot_undo_a_card_move(tmp_path):
    with server(tmp_path) as http:
        original = ok(http.post("/api/runs", json=run_body()))
        post_events(http, event_body(1, "question", text="Which port?"))
        target = ok(http.post("/api/tasks", json={"title": "Destination"}))["id"]
        ok(http.patch(f"/api/tasks/{target}", json={"run_id": "r1"}))
        updated = ok(http.post("/api/runs", json={**original, "tokens_in": 123}))
        assert (updated["tokens_in"], updated["task_id"]) == (123, target)
        assert [t.id for t in snapshot(http).tasks if t.run_id == "r1"] == [target]


@pytest.mark.parametrize("via", ["register", "patch"])
def test_replacing_a_link_detaches_the_previous_runs_question(tmp_path, via):
    with server(tmp_path) as http:
        ask(http)
        task = snapshot(http).tasks[0]
        if via == "register":
            ok(http.post("/api/runs", json=run_body("r2", task_id=task.id)))
        else:
            ok(http.post("/api/runs", json=run_body("r2")))
            ok(http.patch(f"/api/tasks/{task.id}", json={"run_id": "r2"}))
        state = snapshot(http)
        assert state.questions[0].task_id is None
        assert next(r for r in state.runs if r.id == "r1").task_id is None
        assert statuses(http, "r2") == ("running", "in_progress")
