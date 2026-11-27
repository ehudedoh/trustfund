"""Tests des scripts hors réseau."""

from scripts.export_anomaly_dataset import decided_entries
from app.anomalies.journal import JsonlAnomalyJournal, new_entry


def test_export_keeps_only_decided_rows(tmp_path):
    path = tmp_path / "anomalies.jsonl"
    journal = JsonlAnomalyJournal(str(path))
    pending = journal.add(new_entry("demo-event", "R01_amount_mismatch", "high", {"expected_amount": "1"}))
    decided = journal.add(new_entry("demo-campus", "R02_recipient_mismatch", "high", {"destination": "x"}))
    decided.decision = "needs_investigation"
    decided.decision_role = "financeur"
    journal.save(decided)
    rows = decided_entries(str(path))
    assert [row["id"] for row in rows] == [decided.id]
    assert pending.id not in [row["id"] for row in rows]
    assert "destination" in rows[0]["observed_facts"]
