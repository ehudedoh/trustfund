"""Sessions en mémoire, isolées par utilisateur, avec expiration."""

from datetime import datetime, timedelta, timezone
from uuid import uuid4

from pydantic import BaseModel, Field


class SessionMessage(BaseModel):
    role: str
    content: str
    created_at: datetime


class Session(BaseModel):
    session_id: str
    user_id: str
    role: str
    locale: str
    project_id: str | None = None
    messages: list[SessionMessage] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class SessionStore:
    """Contrat remplaçable plus tard par une base de données."""

    def get(self, session_id: str) -> Session | None:
        raise NotImplementedError

    def create(self, user_id: str, role: str, locale: str, project_id: str | None) -> Session:
        raise NotImplementedError

    def append(self, session_id: str, role: str, content: str) -> Session:
        raise NotImplementedError


class MemorySessionStore(SessionStore):
    def __init__(self, ttl_seconds: int) -> None:
        self.ttl_seconds = ttl_seconds
        self._sessions: dict[str, Session] = {}

    def get(self, session_id: str) -> Session | None:
        session = self._sessions.get(session_id)
        if session is None:
            return None
        if datetime.now(timezone.utc) - session.updated_at > timedelta(seconds=self.ttl_seconds):
            self._sessions.pop(session_id, None)
            return None
        return session

    def create(self, user_id: str, role: str, locale: str, project_id: str | None) -> Session:
        now = datetime.now(timezone.utc)
        session = Session(
            session_id=str(uuid4()),
            user_id=user_id,
            role=role,
            locale=locale,
            project_id=project_id,
            created_at=now,
            updated_at=now,
        )
        self._sessions[session.session_id] = session
        return session

    def append(self, session_id: str, role: str, content: str) -> Session:
        session = self.get(session_id)
        if session is None:
            raise KeyError(session_id)
        now = datetime.now(timezone.utc)
        session.messages.append(SessionMessage(role=role, content=content, created_at=now))
        session.updated_at = now
        return session
