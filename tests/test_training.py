"""Tests du pipeline de préparation des données et d'évaluation."""

from app.training.pipeline import (
    evaluate_classification,
    export_prepared_dataset,
    sanitize_and_deduplicate,
    split_dataset,
)
from app.training.schemas import DatasetRecord, anonymize_text, contains_pii


def test_pii_detection_and_anonymization():
    text = "Contact: jean@example.org ou +228 90 12 34 56."
    assert contains_pii(text) is True
    masked, changed = anonymize_text(text)
    assert changed is True
    assert "jean@example.org" not in masked
    assert "90 12 34 56" not in masked
    assert "[EMAIL_MASQUE]" in masked
    assert "[TEL_MASQUE]" in masked


def test_deduplicate_and_leak_free_split(tmp_path):
    records = [
        DatasetRecord(
            record_id="r1",
            agent="intent",
            is_synthetic=True,
            source_id="src-1",
            inputs={"message": "Contact admin@test.org pour le budget"},
            label="financial",
        ),
        DatasetRecord(
            record_id="r1-dup",
            agent="intent",
            is_synthetic=True,
            source_id="src-1",
            inputs={"message": "Contact admin@test.org pour le budget"},
            label="financial",
        ),
        DatasetRecord(
            record_id="r2",
            agent="intent",
            is_synthetic=True,
            source_id="src-2",
            inputs={"message": "Comment marche TrustFund ?"},
            label="conversational",
        ),
        DatasetRecord(
            record_id="r3",
            agent="intent",
            is_synthetic=True,
            source_id="src-3",
            inputs={"message": "Analyse cette facture"},
            label="document",
        ),
    ]
    cleaned, dupes, pii = sanitize_and_deduplicate(records)
    assert len(cleaned) == 3
    assert dupes == 1
    assert pii == 2
    assert all(r.pii_checked for r in cleaned)

    splitted = split_dataset(cleaned, seed=42)
    by_source = {}
    for rec in splitted:
        by_source.setdefault(rec.source_id, set()).add(rec.split)
    assert all(len(s) == 1 for s in by_source.values())

    manifest = export_prepared_dataset(
        splitted,
        tmp_path,
        version="0.1.0",
        agent="intent",
        is_synthetic=True,
        duplicates_removed=dupes,
        pii_redacted_count=pii,
    )
    assert manifest.total_records == 3
    assert (tmp_path / "intent_dataset.jsonl").is_file()
    assert (tmp_path / "intent_manifest.json").is_file()


def test_evaluate_classification_metrics():
    metrics = evaluate_classification(["a", "b", "a"], ["a", "a", "a"])
    assert metrics["count"] == 3
    assert metrics["accuracy"] == 0.6667
    assert 0.0 < metrics["macro_f1"] < 1.0
