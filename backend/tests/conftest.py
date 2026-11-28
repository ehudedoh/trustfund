from collections.abc import Iterator
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from uuid import UUID, uuid4

import jwt
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app
from app.models.enums import UserRole
from app.services.supabase_client import get_supabase_service

TEST_JWT_SECRET = "phase3-test-jwt-secret-not-for-production"


class FakeProfilesTable:
    def __init__(self, rows: list[dict]) -> None:
        self.rows = rows
        self._filters: dict[str, str] = {}
        self._updates: dict | None = None

    def select(self, *_args, **_kwargs) -> "FakeProfilesTable":
        return self

    def eq(self, column: str, value: str) -> "FakeProfilesTable":
        self._filters[column] = str(value)
        return self

    def limit(self, *_args, **_kwargs) -> "FakeProfilesTable":
        return self

    def update(self, payload: dict) -> "FakeProfilesTable":
        self._updates = dict(payload)
        return self

    def execute(self) -> SimpleNamespace:
        matched = [
            row
            for row in self.rows
            if all(str(row.get(key)) == value for key, value in self._filters.items())
        ]
        if self._updates is not None:
            for row in matched:
                row.update(self._updates)
                row["updated_at"] = datetime.now(timezone.utc).isoformat()
            self._updates = None
        return SimpleNamespace(data=matched)


class FakeSupabase:
    def __init__(self, rows: list[dict]) -> None:
        self.rows = rows

    def table(self, name: str) -> FakeProfilesTable:
        assert name == "profiles"
        return FakeProfilesTable(self.rows)


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def jwt_secret(monkeypatch: pytest.MonkeyPatch) -> str:
    get_settings.cache_clear()
    get_supabase_service.cache_clear()
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    monkeypatch.setenv("SUPABASE_JWT_AUDIENCE", "authenticated")
    get_settings.cache_clear()
    yield TEST_JWT_SECRET
    get_settings.cache_clear()
    get_supabase_service.cache_clear()


def make_access_token(
    user_id: UUID,
    secret: str = TEST_JWT_SECRET,
    *,
    expired: bool = False,
    audience: str = "authenticated",
    extra: dict | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "aud": audience,
        "role": "authenticated",
        "email": "user@example.com",
        "exp": now - timedelta(hours=1) if expired else now + timedelta(hours=1),
        "iat": now - timedelta(minutes=1),
    }
    if extra:
        payload.update(extra)
    return jwt.encode(payload, secret, algorithm="HS256")


def profile_row(user_id: UUID, role: UserRole = UserRole.BENEFICIARY) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": str(user_id),
        "full_name": "Ada Lovelace",
        "phone": None,
        "role": role.value,
        "avatar_url": None,
        "created_at": now,
        "updated_at": now,
    }


@pytest.fixture
def beneficiary_id() -> UUID:
    return uuid4()


@pytest.fixture
def fake_beneficiary(monkeypatch: pytest.MonkeyPatch, beneficiary_id: UUID) -> UUID:
    fake = FakeSupabase([profile_row(beneficiary_id, UserRole.BENEFICIARY)])
    monkeypatch.setattr(
        "app.services.profile_service.get_supabase_service", lambda: fake
    )
    return beneficiary_id


@pytest.fixture
def fake_admin(monkeypatch: pytest.MonkeyPatch) -> UUID:
    user_id = uuid4()
    fake = FakeSupabase([profile_row(user_id, UserRole.ADMIN)])
    monkeypatch.setattr(
        "app.services.profile_service.get_supabase_service", lambda: fake
    )
    return user_id
