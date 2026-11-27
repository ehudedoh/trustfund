"""Exporte les anomalies qui ont reçu une décision humaine.

Le journal est la source des futures données d'amélioration des règles.
Ce script n'entraîne aucun modèle.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.anomalies.journal import JsonlAnomalyJournal  # noqa: E402
from app.core.config import get_settings  # noqa: E402


def decided_entries(path: str) -> list[dict]:
    journal = JsonlAnomalyJournal(path)
    exported = []
    for entry in journal.list_all():
        if entry.decision is None:
            continue
        exported.append(
            {
                "id": entry.id,
                "dossier_id": entry.dossier_id,
                "rule_id": entry.rule_id,
                "severity": entry.severity,
                "observed_facts": entry.observed_facts,
                "decision": entry.decision,
                "decision_role": entry.decision_role,
                "decision_at": entry.decision_at.isoformat() if entry.decision_at else None,
            }
        )
    return exported


def main() -> None:
    settings = get_settings()
    rows = decided_entries(settings.anomaly_journal_path)
    print(json.dumps(rows, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
