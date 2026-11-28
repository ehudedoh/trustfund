"""Journal et décision humaine."""

from app.anomalies.journal import JsonlAnomalyJournal, MemoryAnomalyJournal, new_entry


def _entry():
    return new_entry("demo-campus", "R01_amount_mismatch", "high", {"expected_amount": "800"})


def test_memory_journal_roundtrip():
    journal = MemoryAnomalyJournal()
    entry = journal.add(_entry())
    assert journal.get(entry.id).status == "pending"
    assert journal.get(entry.id).decision is None
    assert "nom" not in entry.observed_facts


def test_jsonl_journal_roundtrip(tmp_path):
    journal = JsonlAnomalyJournal(str(tmp_path / "data" / "anomalies.jsonl"))
    entry = journal.add(_entry())
    again = JsonlAnomalyJournal(str(tmp_path / "data" / "anomalies.jsonl"))
    loaded = again.get(entry.id)
    assert loaded.dossier_id == "demo-campus"
    assert loaded.rule_id == "R01_amount_mismatch"


def test_decision_and_rejected_role(client, settings):
    from tests.conftest import identity_headers

    entry = client.journal.add(_entry())
    refused = client.post(
        f"/api/v1/anomalies/{entry.id}/decision",
        json={"decision": "confirmed"},
        headers=identity_headers(settings, user_id="fournisseur-1", role="fournisseur"),
    )
    assert refused.status_code == 403
    assert client.journal.get(entry.id).status == "pending"
    accepted = client.post(
        f"/api/v1/anomalies/{entry.id}/decision",
        json={"decision": "false_alarm"},
        headers=identity_headers(settings, user_id="admin-1", role="administrateur"),
    )
    assert accepted.status_code == 200
    saved = client.journal.get(entry.id)
    assert saved.decision == "false_alarm"
    assert saved.decision_role == "administrateur"
    assert saved.decided_by == "admin-1"
    assert saved.status == "false_alarm"
    beneficiary = client.post(
        f"/api/v1/anomalies/{entry.id}/decision",
        json={"decision": "confirmed"},
        headers=identity_headers(settings, user_id="b", role="beneficiaire"),
    )
    assert beneficiary.status_code == 403
