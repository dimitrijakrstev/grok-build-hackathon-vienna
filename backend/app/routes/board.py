"""Snapshot, tasks, questions and sticky notes."""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

from app.replay import playback_session, restart
from app.routes.deps import ChangesState, Server
from app.schemas import AnswerRequest, NoteCreate, Question, Snapshot, StickyNote, Task, TaskCreate, TaskPatch


@asynccontextmanager
async def _lifespan(app: FastAPI) -> AsyncIterator[None]:
    async with playback_session(app.state.services.store):
        yield


router = APIRouter(prefix="/api", tags=["board"], lifespan=_lifespan)


@router.post("/replay/restart")
async def restart_replay(server: Server) -> Snapshot:
    return restart(server.store, server.hub.publish)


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
