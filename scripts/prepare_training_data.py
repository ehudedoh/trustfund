"""Prépare les jeux de données synthétiques de test et évalue les baselines déterministes.

N'appelle aucun modèle Gemini, ne lance aucun entraînement coûteux et marque
explicitement toutes les données générées comme `is_synthetic=True`.

Usage :
    python scripts/prepare_training_data.py
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.agents.intents import detect_intent  # noqa: E402
from app.training.pipeline import (  # noqa: E402
    evaluate_classification,
    export_prepared_dataset,
    sanitize_and_deduplicate,
    split_dataset,
)
from app.training.schemas import DatasetRecord  # noqa: E402

OUT_DIR = ROOT / "tests" / "data" / "training"


def _synthetic_intent_records() -> list[DatasetRecord]:
    samples = [
        ("i1", "s1", "Comment fonctionne une tranche sur TrustFund ?", [], "conversational"),
        ("i2", "s2", "Explique-moi le rôle du financeur.", [], "conversational"),
        ("i3", "s3", "Analyse cette facture s'il te plaît", [{"type": "document"}], "document"),
        ("i4", "s4", "Vérifie ce reçu de paiement", [{"type": "document"}], "document"),
        ("i5", "s5", "Analyse cette photo du chantier", [{"type": "image"}], "vision"),
        ("i6", "s6", "Examine cette image de livraison", [{"type": "image"}], "vision"),
        ("i7", "s7", "Quel est le budget du projet ?", [], "financial"),
        ("i8", "s8", "Vérifie les dépenses de ce dossier", [], "financial"),
        ("i9", "s9", "Y a-t-il des anomalies sur ce dossier ?", [], "antifraud"),
        ("i10", "s10", "Signale toute anomalie détectée", [], "antifraud"),
    ]
    return [
        DatasetRecord(
            record_id=rid,
            agent="intent",
            is_synthetic=True,
            source_id=src,
            inputs={"message": msg, "attachments": att},
            label=label,
        )
        for rid, src, msg, att, label in samples
    ]


def main() -> None:
    raw = _synthetic_intent_records()
    cleaned, dupes, pii = sanitize_and_deduplicate(raw)
    split_records = split_dataset(cleaned, seed=42)
    manifest = export_prepared_dataset(
        split_records,
        OUT_DIR,
        version="0.1.0-synthetic",
        agent="intent",
        is_synthetic=True,
        duplicates_removed=dupes,
        pii_redacted_count=pii,
    )

    y_true = [str(r.label) for r in split_records]
    y_pred = [
        detect_intent(r.inputs["message"], r.inputs.get("attachments"))
        for r in split_records
    ]
    metrics = evaluate_classification(y_true, y_pred)
    report = {
        "note": "Données synthétiques uniquement (is_synthetic=True). Baseline déterministe detect_intent.",
        "manifest": manifest.model_dump(),
        "baseline_metrics": metrics,
    }
    (OUT_DIR / "intent_baseline_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Jeu synthétique préparé : {manifest.total_records} exemples | splits={manifest.splits}")
    print(f"Baseline routage accuracy={metrics['accuracy']} macro_f1={metrics['macro_f1']}")


if __name__ == "__main__":
    main()
