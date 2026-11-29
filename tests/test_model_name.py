
"""Le nom chargé au démarrage doit être le modèle validé."""

from pathlib import Path

from app.core.config import Settings

VALIDATED_MODEL = "gemini-3.5-flash"


def _env_value(path: Path, key: str) -> str:
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        name, value = stripped.split("=", 1)
        if name.strip() == key:
            return value.strip().strip('"').strip("'")
    raise AssertionError(f"{key} absent de {path.name}")


def test_talk_ia_model_name_is_the_configured_model(monkeypatch):
    monkeypatch.delenv("TALK_IA_MODEL_NAME", raising=False)

    example = _env_value(Path(".env.example"), "TALK_IA_MODEL_NAME")
    runtime = _env_value(Path(".env"), "TALK_IA_MODEL_NAME")

    assert example == VALIDATED_MODEL
    assert runtime == example
    assert Settings.model_fields["talk_ia_model_name"].default == example

    loaded = Settings(_env_file=".env")
    assert loaded.talk_ia_model_name == example
