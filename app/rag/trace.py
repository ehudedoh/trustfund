"""Journal local des réponses et de leurs sources. Pas de secret, pas d'identifiant personnel."""

import json
from datetime import datetime, timezone
from pathlib import Path

from app.core.text import redact_secrets


def record_answer(path: str, payload: dict, secrets: list[str]) -> None:
    if not path:
        return
    target = Path(path)
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        safe = {
            "at": datetime.now(timezone.utc).isoformat(),
            "request_id": payload.get("request_id"),
            "role": payload.get("role"),
            "project_id": payload.get("project_id"),
            "question": redact_secrets(str(payload.get("question") or "")[:1000], secrets),
            "reply": redact_secrets(str(payload.get("reply") or "")[:1500], secrets),
            "agent": payload.get("agent"),
            "tools": payload.get("tools") or [],
            "sources": payload.get("sources") or [],
            "notices": payload.get("notices") or [],
        }
        with target.open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(safe, ensure_ascii=False) + "\n")
    except OSError:
        return
