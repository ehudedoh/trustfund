from datetime import datetime, timedelta, timezone
from decimal import Decimal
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
_SUPABASE_PATCH_TARGETS = (
    "app.services.profile_service.get_supabase_service",
    "app.services.project_service.get_supabase_service",
    "app.services.supplier_service.get_supabase_service",
    "app.services.tranche_service.get_supabase_service",
    "app.services.audit_service.get_supabase_service",
    "app.services.proof_service.get_supabase_service",
    "app.services.lia_service.get_supabase_service",
    "app.services.phone_auth_service.get_supabase_service",
    "app.services.solana_service.get_supabase_service",
    "app.services.transaction_service.get_supabase_service",
    "app.services.dossier_service.get_supabase_service",
    "app.services.notification_service.get_supabase_service",
    "app.services.talk_ia_service.get_supabase_service",
    "app.services.elevenlabs_service.get_supabase_service",
)


def _jsonish(value):
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, Decimal):
        return format(value, "f")
    if hasattr(value, "value") and not isinstance(value, (str, int, float, bool)):
        return value.value
    return value


class FakeTable:
    def __init__(self, store: dict[str, list[dict]], name: str) -> None:
        self.store = store
        self.name = name
        self._op = "select"
        self._filters: list[tuple[str, object]] = []
        self._payload = None
        self._limit: int | None = None

    def select(self, *_args, **_kwargs) -> "FakeTable":
        self._op = "select"
        return self

    def insert(self, payload) -> "FakeTable":
        self._op = "insert"
        self._payload = payload
        return self

    def update(self, payload: dict) -> "FakeTable":
        self._op = "update"
        self._payload = payload
        return self

    def delete(self) -> "FakeTable":
        self._op = "delete"
        return self

    def eq(self, column: str, value) -> "FakeTable":
        self._filters.append((column, value))
        return self

    def limit(self, count: int) -> "FakeTable":
        self._limit = count
        return self

    def _matches(self, row: dict) -> bool:
        return all(str(row.get(column)) == str(value) for column, value in self._filters)

    def execute(self) -> SimpleNamespace:
        rows = self.store.setdefault(self.name, [])
        matched = [row for row in rows if self._matches(row)]
        now = datetime.now(timezone.utc).isoformat()
        if self._op == "select":
            data = matched[: self._limit] if self._limit is not None else matched
            return SimpleNamespace(data=data, count=len(matched))
        if self._op == "insert":
            items = self._payload if isinstance(self._payload, list) else [self._payload]
            created = []
            for item in items:
                row = {key: _jsonish(val) for key, val in dict(item).items()}
                row.setdefault("id", str(uuid4()))
                row.setdefault("created_at", now)
                row.setdefault("updated_at", now)
                rows.append(row)
                created.append(row)
            return SimpleNamespace(data=created)
        if self._op == "update":
            payload = {key: _jsonish(val) for key, val in dict(self._payload).items()}
            updated = []
            for row in matched:
                row.update(payload)
                row["updated_at"] = now
                updated.append(row)
            return SimpleNamespace(data=updated)
        if self._op == "delete":
            self.store[self.name] = [row for row in rows if not self._matches(row)]
            return SimpleNamespace(data=matched)
        return SimpleNamespace(data=[])


class FakeStorageBucket:
    def __init__(self, objects: dict[str, bytes], bucket: str) -> None:
        self.objects = objects
        self.bucket = bucket

    def upload(self, path: str, data: bytes, file_options=None):
        self.objects[f"{self.bucket}/{path}"] = data
        return {"path": path}

    def download(self, path: str) -> bytes:
        data = self.objects.get(f"{self.bucket}/{path}")
        if data is None:
            raise FileNotFoundError(path)
        return data

    def remove(self, paths: list[str]):
        for path in paths:
            self.objects.pop(f"{self.bucket}/{path}", None)
        return {"removed": paths}

    def create_signed_url(self, path: str, expires_in: int):
        return {
            "signedUrl": f"https://signed.local/{self.bucket}/{path}?exp={expires_in}"
        }


class FakeStorage:
    def __init__(self) -> None:
        self.objects: dict[str, bytes] = {}

    def from_(self, bucket: str) -> FakeStorageBucket:
        return FakeStorageBucket(self.objects, bucket)


class FakeSupabase:
    def __init__(
        self,
        rows: list[dict] | None = None,
        tables: dict[str, list[dict]] | None = None,
    ) -> None:
        self.tables: dict[str, list[dict]] = {
            name: list(items) for name, items in (tables or {}).items()
        }
        if rows is not None:
            self.tables["profiles"] = list(rows)
        for name in (
            "profiles",
            "projects",
            "suppliers",
            "project_suppliers",
            "tranches",
            "audit_logs",
            "proofs",
            "transactions",
            "notifications",
        ):
            self.tables.setdefault(name, [])
        self.storage = FakeStorage()
        self.auth = SimpleNamespace(admin=_FakeAuthAdmin(self))

    def table(self, name: str) -> FakeTable:
        return FakeTable(self.tables, name)


class _FakeAuthAdmin:
    def __init__(self, fake: FakeSupabase) -> None:
        self.fake = fake

    def create_user(self, attrs: dict) -> SimpleNamespace:
        uid = uuid4()
        meta = attrs.get("user_metadata") or {}
        now = datetime.now(timezone.utc).isoformat()
        self.fake.tables.setdefault("profiles", []).append(
            {
                "id": str(uid),
                "full_name": meta.get("full_name") or "",
                "phone": attrs.get("phone") or meta.get("phone"),
                "role": meta.get("role") or "beneficiary",
                "avatar_url": None,
                "created_at": now,
                "updated_at": now,
            }
        )
        return SimpleNamespace(user=SimpleNamespace(id=uid))


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def jwt_secret(monkeypatch: pytest.MonkeyPatch) -> str:
    get_settings.cache_clear()
    get_supabase_service.cache_clear()
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    monkeypatch.setenv("SUPABASE_JWT_AUDIENCE", "authenticated")
    monkeypatch.setenv("SOLANA_PROGRAM_ID", "")
    monkeypatch.setenv("LIA_PROVIDER", "gemini")
    monkeypatch.setenv("LIA_API_KEY", "test-not-a-real-gemini-key")
    monkeypatch.setenv("LIA_MODEL", "gemini-3.1-flash-lite")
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


def auth_header(user_id: UUID, secret: str = TEST_JWT_SECRET) -> dict[str, str]:
    return {"Authorization": f"Bearer {make_access_token(user_id, secret)}"}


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


def mock_gemini_vision(scores: dict | None = None):
    receipt = 25
    context = 20
    image = 15
    if scores:
        receipt = scores.get("receipt", receipt)
        context = scores.get("context", context)
        image = scores.get("image", image)

    def fake_analyze(_image, _mime, _context):
        return {
            "available": True,
            "receipt": {
                "supplier": "Agro Lomé",
                "amount": "50",
                "date": "2026-01-01",
                "score": receipt,
                "status": "passed" if receipt >= 20 else "warning",
                "note": "mock gemini",
            },
            "context": {
                "score": context,
                "status": "passed" if context >= 15 else "warning",
                "note": "mock gemini",
            },
            "image": {
                "score": image,
                "status": "passed" if image >= 12 else "warning",
                "ai_generated": False,
                "note": "mock gemini",
            },
            "reasons": ["Analyse Gemini mockée en tests unitaires."],
        }

    return fake_analyze


@pytest.fixture(autouse=True)
def mock_lia_gemini(monkeypatch: pytest.MonkeyPatch) -> None:
    fake = mock_gemini_vision()
    monkeypatch.setattr("app.services.lia_service.analyze_proof_image", fake)


def patch_supabase(monkeypatch: pytest.MonkeyPatch, fake: FakeSupabase) -> None:
    for target in _SUPABASE_PATCH_TARGETS:
        monkeypatch.setattr(target, lambda fake=fake: fake)


@pytest.fixture
def beneficiary_id() -> UUID:
    return uuid4()


@pytest.fixture
def fake_beneficiary(
    monkeypatch: pytest.MonkeyPatch, beneficiary_id: UUID
) -> UUID:
    fake = FakeSupabase([profile_row(beneficiary_id, UserRole.BENEFICIARY)])
    patch_supabase(monkeypatch, fake)
    return beneficiary_id


@pytest.fixture
def fake_admin(monkeypatch: pytest.MonkeyPatch) -> UUID:
    user_id = uuid4()
    fake = FakeSupabase([profile_row(user_id, UserRole.ADMIN)])
    patch_supabase(monkeypatch, fake)
    return user_id


@pytest.fixture
def domain(monkeypatch: pytest.MonkeyPatch, jwt_secret: str) -> SimpleNamespace:
    beneficiary = uuid4()
    sponsor = uuid4()
    admin = uuid4()
    other = uuid4()
    fake = FakeSupabase(
        tables={
            "profiles": [
                profile_row(beneficiary, UserRole.BENEFICIARY),
                profile_row(sponsor, UserRole.SPONSOR),
                profile_row(admin, UserRole.ADMIN),
                profile_row(other, UserRole.BENEFICIARY),
            ]
        }
    )
    patch_supabase(monkeypatch, fake)
    return SimpleNamespace(
        db=fake,
        beneficiary=beneficiary,
        sponsor=sponsor,
        admin=admin,
        other=other,
        secret=jwt_secret,
    )
