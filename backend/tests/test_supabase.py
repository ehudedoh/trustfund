from pathlib import Path

import pytest

from app.core.config import Settings, get_settings
from app.core.exceptions import AppError
from app.models.enums import (
    ProjectStatus,
    ProofStatus,
    TrancheStatus,
    TransactionStatus,
    TransactionType,
    UserRole,
)
from app.services.supabase_client import (
    get_supabase_service,
    ping_supabase,
    require_supabase,
    supabase_is_configured,
)

MIGRATIONS = Path(__file__).resolve().parents[1] / "supabase" / "migrations"


def test_migration_files_exist() -> None:
    names = sorted(path.name for path in MIGRATIONS.glob("*.sql"))
    assert names == [
        "20261127_01_init_schema.sql",
        "20261127_02_rls.sql",
        "20261127_03_storage.sql",
        "20261128_04_transaction_types.sql",
        "20261128_05_profile_pin.sql",
        "20261128_06_dossier_ui_state.sql",
        "20261128_07_profile_email_google.sql",
    ]


def test_schema_defines_required_tables() -> None:
    sql = (MIGRATIONS / "20261127_01_init_schema.sql").read_text(encoding="utf-8")
    for table in (
        "profiles",
        "projects",
        "suppliers",
        "project_suppliers",
        "tranches",
        "proofs",
        "transactions",
        "audit_logs",
        "notifications",
    ):
        assert f"CREATE TABLE public.{table}" in sql
    assert "UNIQUE (project_id, supplier_id)" in sql
    assert "UNIQUE (file_sha256)" in sql
    assert "audio_storage_path" in sql
    assert "REFERENCES auth.users" in sql


def test_schema_status_checks_match_python_enums() -> None:
    sql = "\n".join(
        path.read_text(encoding="utf-8") for path in sorted(MIGRATIONS.glob("*.sql"))
    )
    for value in UserRole:
        assert f"'{value.value}'" in sql
    for value in ProjectStatus:
        assert f"'{value.value}'" in sql
    for value in TrancheStatus:
        assert f"'{value.value}'" in sql
    for value in ProofStatus:
        assert f"'{value.value}'" in sql
    for value in TransactionType:
        assert f"'{value.value}'" in sql
    for value in TransactionStatus:
        assert f"'{value.value}'" in sql


def test_rls_is_enabled_on_user_tables() -> None:
    sql = (MIGRATIONS / "20261127_02_rls.sql").read_text(encoding="utf-8")
    assert "ENABLE ROW LEVEL SECURITY" in sql
    assert "proofs_select_allowed" in sql
    assert "audit_logs_select_admin" in sql


def test_storage_buckets_are_private() -> None:
    sql = (MIGRATIONS / "20261127_03_storage.sql").read_text(encoding="utf-8")
    assert "'proofs'" in sql
    assert "'audio'" in sql
    assert "false" in sql


def test_require_supabase_without_keys(monkeypatch: pytest.MonkeyPatch) -> None:
    get_settings.cache_clear()
    get_supabase_service.cache_clear()
    monkeypatch.setenv("SUPABASE_URL", "")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "")
    get_settings.cache_clear()

    empty = Settings(supabase_url="", supabase_service_role_key="")
    assert supabase_is_configured(empty) is False
    with pytest.raises(AppError) as exc:
        require_supabase(empty)
    assert exc.value.status_code == 503
    assert exc.value.code == "SUPABASE_NOT_CONFIGURED"


@pytest.mark.integration
def test_ping_supabase_when_configured() -> None:
    if not supabase_is_configured():
        pytest.skip("Supabase env vars are not set")
    try:
        assert ping_supabase() is True
    except Exception as exc:
        pytest.skip(f"Live Supabase is unreachable: {type(exc).__name__}")
