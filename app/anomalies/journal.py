"""Journal d'anomalies. Le fichier JSONL ne contient pas de donnée personnelle."""

import json
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from pydantic import BaseModel


class JournalEntry(BaseModel):
    id: str
    created_at: datetime
    dossier_id: str
    rule_id: str
    severity: str
    observed_facts: dict
    status: str = "pending"
    decision: str | None = None
    decision_role: str | None = None
    decision_at: datetime | None = None
    decided_by: str | None = None


class AnomalyJournal:
    def add(self, entry: JournalEntry) -> JournalEntry:
        raise NotImplementedError

    def get(self, anomaly_id: str) -> JournalEntry | None:
        raise NotImplementedError

    def list_all(self) -> list[JournalEntry]:
        raise NotImplementedError

    def save(self, entry: JournalEntry) -> JournalEntry:
        raise NotImplementedError


def new_entry(dossier_id: str, rule_id: str, severity: str, facts: dict) -> JournalEntry:
    return JournalEntry(
        id=str(uuid4()),
        created_at=datetime.now(timezone.utc),
        dossier_id=dossier_id,
        rule_id=rule_id,
        severity=severity,
        observed_facts=facts,
        status="pending",
    )


class MemoryAnomalyJournal(AnomalyJournal):
    def __init__(self) -> None:
        self._items: dict[str, JournalEntry] = {}

    def add(self, entry: JournalEntry) -> JournalEntry:
        self._items[entry.id] = entry
        return entry

    def get(self, anomaly_id: str) -> JournalEntry | None:
        return self._items.get(anomaly_id)

    def list_all(self) -> list[JournalEntry]:
        return list(self._items.values())

    def save(self, entry: JournalEntry) -> JournalEntry:
        self._items[entry.id] = entry
        return entry


class JsonlAnomalyJournal(AnomalyJournal):
    def __init__(self, path: str) -> None:
        self.path = Path(path)

    def add(self, entry: JournalEntry) -> JournalEntry:
        items = self.list_all()
        items.append(entry)
        self._write(items)
        return entry

    def get(self, anomaly_id: str) -> JournalEntry | None:
        for entry in self.list_all():
            if entry.id == anomaly_id:
                return entry
        return None

    def list_all(self) -> list[JournalEntry]:
        if not self.path.exists():
            return []
        entries: list[JournalEntry] = []
        for line in self.path.read_text(encoding="utf-8").splitlines():
            if line.strip():
                entries.append(JournalEntry.model_validate(json.loads(line)))
        return entries

    def save(self, entry: JournalEntry) -> JournalEntry:
        items = [item for item in self.list_all() if item.id != entry.id]
        items.append(entry)
        self._write(items)
        return entry

    def _write(self, items: list[JournalEntry]) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        payload = "\n".join(item.model_dump_json() for item in items)
        text = payload + ("\n" if payload else "")
        self.path.write_text(text, encoding="utf-8")


def build_journal(path: str, memory: bool = False) -> AnomalyJournal:
    if memory or not path:
        return MemoryAnomalyJournal()
    return JsonlAnomalyJournal(path)
