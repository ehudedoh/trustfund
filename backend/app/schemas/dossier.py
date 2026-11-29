from decimal import Decimal
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class DossierCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    objet: str = Field(min_length=2, max_length=200)
    montant_demande: Decimal = Field(gt=0, max_digits=20, decimal_places=6)
    quartier: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=4000)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    fournisseur_id: UUID | None = None
    fournisseur_externe_tel: str | None = Field(default=None, max_length=40)
    resume: dict[str, Any] | None = None
    resume_echange: str = Field(default="", max_length=4000)


class DossierAction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal[
        "refuse",
        "complement",
        "complement_fourni",
        "approve",
        "litige",
        "reponse_litige",
        "traiter_litige",
        "livraison",
        "cloture",
        "resume",
        "score",
        "conversion",
        "release",
    ]
    motif: str | None = Field(default=None, max_length=2000)
    message: str | None = Field(default=None, max_length=4000)
    description: str | None = Field(default=None, max_length=4000)
    photo_id: str | None = Field(default=None, max_length=80)
    element: str | None = Field(default=None, max_length=400)
    precision: str | None = Field(default=None, max_length=2000)
    decision: str | None = Field(default=None, max_length=2000)
    resume: str | None = Field(default=None, max_length=4000)
    montant_valide: Decimal | None = Field(default=None, gt=0)
    tranches: list[Decimal] | None = None
    tranche_index: int | None = Field(default=None, gt=0)
    score: int | None = Field(default=None, ge=0, le=100)
    elements_score: str | None = Field(default=None, max_length=2000)
    conversion: dict[str, Any] | None = None
    wallet: str | None = Field(default=None, max_length=64)
    ouvert_par: str | None = Field(default=None, max_length=20)
