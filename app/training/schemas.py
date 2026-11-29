"""Schémas de jeux de données et contrôles d'anonymisation (Phase A & B)."""

import re
from typing import Literal

from pydantic import BaseModel, Field

AgentTarget = Literal["document", "financial", "vision", "antifraud", "intent"]
SplitName = Literal["train", "val", "test"]

_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PHONE_RE = re.compile(r"(?:\+?\d[\d\s().-]{7,}\d)")


class DatasetRecord(BaseModel):
    """Un exemple normalisé pour l'entraînement ou l'évaluation d'un agent."""

    record_id: str = Field(min_length=1)
    agent: AgentTarget
    is_synthetic: bool = Field(
        description="True pour les données synthétiques de test, False uniquement pour les données réelles validées."
    )
    source_id: str = Field(min_length=1)
    split: SplitName | None = None
    inputs: dict
    label: dict | str
    pii_checked: bool = False


class DatasetManifest(BaseModel):
    """Métadonnées versionnées d'un jeu de données préparé."""

    version: str
    agent: AgentTarget
    is_synthetic: bool
    total_records: int
    duplicates_removed: int
    pii_redacted_count: int
    splits: dict[str, int]
    dataset_sha256: str


def contains_pii(text: str) -> bool:
    """Détecte les motifs évidents de données personnelles (email, téléphone)."""
    if not text:
        return False
    return bool(_EMAIL_RE.search(text) or _PHONE_RE.search(text))


def anonymize_text(text: str) -> tuple[str, bool]:
    """Masque les emails et numéros de téléphone. Retourne (texte, modifié)."""
    if not text:
        return text, False
    updated = _EMAIL_RE.sub("[EMAIL_MASQUE]", text)
    updated = _PHONE_RE.sub("[TEL_MASQUE]", updated)
    return updated, updated != text
