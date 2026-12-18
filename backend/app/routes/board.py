"""Snapshot, tasks, questions and sticky notes."""

from __future__ import annotations

from fastapi import APIRouter

from app.routes.deps import ChangesState, Server
from app.schemas import AnswerRequest, NoteCreate, Question, Snapshot, StickyNote, Task, TaskCreate, TaskPatch

router = APIRouter(prefix="/api", tags=["board"])


@router.get("/snapshot")
async def get_snapshot(server: Server) -> Snapshot:
    return server.store.snapshot()


@router.post("/tasks", dependencies=[ChangesState])
async def create_task(body: TaskCreate, server: Server) -> Task:
    return server.store.create_task(body)


@router.patch("/tasks/{task_id}", dependencies=[ChangesState])
async def patch_task(task_id: str, body: TaskPatch, server: Server) -> Task:
    return server.store.patch_task(task_id, body)


@router.post("/questions/{question_id}/answer", dependencies=[ChangesState])
async def answer_question(question_id: str, body: AnswerRequest, server: Server) -> Question:
    question = server.store.answer(question_id, body)
    server.bridges.wake(question.run_id)
    return question


@router.post("/notes", dependencies=[ChangesState])
async def create_note(body: NoteCreate, server: Server) -> StickyNote:
    return server.store.create_note(body)


@router.post("/notes/{note_id}/seen", dependencies=[ChangesState])
async def mark_note_seen(note_id: str, server: Server) -> StickyNote:
    return server.store.mark_note_seen(note_id)
