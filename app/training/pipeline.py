"""Pipeline de préparation, déduplication, split sans fuite et évaluation baseline."""

import hashlib
import json
import random
from pathlib import Path

from app.training.schemas import DatasetManifest, DatasetRecord, anonymize_text


def _canonical_hash(record: DatasetRecord) -> str:
    payload = json.dumps(
        {"agent": record.agent, "inputs": record.inputs, "label": record.label},
        sort_keys=True,
        ensure_ascii=False,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def sanitize_and_deduplicate(records: list[DatasetRecord]) -> tuple[list[DatasetRecord], int, int]:
    """Anonymise les champs texte, marque pii_checked=True et supprime les doublons exacts."""
    seen_hashes: set[str] = set()
    cleaned: list[DatasetRecord] = []
    duplicates = 0
    pii_count = 0

    for rec in records:
        new_inputs, changed = _anonymize_mapping(rec.inputs)
        if changed:
            pii_count += 1
        updated = rec.model_copy(update={"inputs": new_inputs, "pii_checked": True})
        digest = _canonical_hash(updated)
        if digest in seen_hashes:
            duplicates += 1
            continue
        seen_hashes.add(digest)
        cleaned.append(updated)

    return cleaned, duplicates, pii_count


def _anonymize_mapping(obj):
    if isinstance(obj, str):
        return anonymize_text(obj)
    if isinstance(obj, list):
        changed = False
        out = []
        for item in obj:
            v, c = _anonymize_mapping(item)
            out.append(v)
            changed = changed or c
        return out, changed
    if isinstance(obj, dict):
        changed = False
        out = {}
        for k, v in obj.items():
            nv, c = _anonymize_mapping(v)
            out[k] = nv
            changed = changed or c
        return out, changed
    return obj, False


def split_dataset(
    records: list[DatasetRecord],
    *,
    train_ratio: float = 0.7,
    val_ratio: float = 0.15,
    seed: int = 42,
) -> list[DatasetRecord]:
    """Sépare train/val/test par source_id pour éviter toute fuite entre ensembles."""
    if not records:
        return []
    groups: dict[str, list[DatasetRecord]] = {}
    for rec in records:
        groups.setdefault(rec.source_id, []).append(rec)

    source_keys = sorted(groups.keys())
    rng = random.Random(seed)
    rng.shuffle(source_keys)

    n = len(source_keys)
    n_train = max(1, int(round(n * train_ratio))) if n >= 3 else max(1, n - 1) if n == 2 else 1
    n_val = max(1, int(round(n * val_ratio))) if n >= 3 else 0
    if n_train + n_val >= n and n >= 3:
        n_val = max(1, n - n_train - 1)

    train_keys = set(source_keys[:n_train])
    val_keys = set(source_keys[n_train : n_train + n_val])

    out: list[DatasetRecord] = []
    for key in source_keys:
        split = "train" if key in train_keys else "val" if key in val_keys else "test"
        for rec in groups[key]:
            out.append(rec.model_copy(update={"split": split}))
    return out


def evaluate_classification(y_true: list[str], y_pred: list[str]) -> dict:
    """Calcule accuracy et F1 macro sans dépendance externe lourde."""
    if len(y_true) != len(y_pred) or not y_true:
        return {"count": 0, "accuracy": 0.0, "macro_f1": 0.0, "per_class": {}}

    labels = sorted(set(y_true) | set(y_pred))
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    per_class: dict[str, dict[str, float]] = {}
    f1s: list[float] = []

    for label in labels:
        tp = sum(1 for t, p in zip(y_true, y_pred) if t == label and p == label)
        fp = sum(1 for t, p in zip(y_true, y_pred) if t != label and p == label)
        fn = sum(1 for t, p in zip(y_true, y_pred) if t == label and p != label)
        precision = tp / (tp + fp) if (tp + fp) else 0.0
        recall = tp / (tp + fn) if (tp + fn) else 0.0
        f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0
        per_class[label] = {
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1": round(f1, 4),
        }
        f1s.append(f1)

    return {
        "count": len(y_true),
        "accuracy": round(correct / len(y_true), 4),
        "macro_f1": round(sum(f1s) / len(f1s), 4),
        "per_class": per_class,
    }


def export_prepared_dataset(
    records: list[DatasetRecord],
    out_dir: Path,
    *,
    version: str,
    agent: str,
    is_synthetic: bool,
    duplicates_removed: int,
    pii_redacted_count: int,
) -> DatasetManifest:
    """Écrit le dataset JSONL et son manifeste versionné."""
    out_dir.mkdir(parents=True, exist_ok=True)
    jsonl_path = out_dir / f"{agent}_dataset.jsonl"
    lines = [rec.model_dump_json() for rec in records]
    content = "\n".join(lines) + ("\n" if lines else "")
    jsonl_path.write_text(content, encoding="utf-8")

    splits = {"train": 0, "val": 0, "test": 0}
    for rec in records:
        if rec.split in splits:
            splits[rec.split] += 1

    digest = hashlib.sha256(content.encode("utf-8")).hexdigest()
    manifest = DatasetManifest(
        version=version,
        agent=agent,  # type: ignore[arg-type]
        is_synthetic=is_synthetic,
        total_records=len(records),
        duplicates_removed=duplicates_removed,
        pii_redacted_count=pii_redacted_count,
        splits=splits,
        dataset_sha256=digest,
    )
    (out_dir / f"{agent}_manifest.json").write_text(
        manifest.model_dump_json(indent=2), encoding="utf-8"
    )
    return manifest
