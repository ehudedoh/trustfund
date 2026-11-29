from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ProjectStatus


class ProjectCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=1, max_length=4000)
    category: str = Field(min_length=1, max_length=100)
    location_name: str = Field(min_length=1, max_length=200)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    geofence_radius_m: int = Field(default=200, gt=0, le=5000)
    requested_amount: Decimal = Field(gt=0, max_digits=20, decimal_places=6)
    currency: str = Field(default="USDC", max_length=10)
    displayed_currency: str = Field(default="FCFA", max_length=10)


class ProjectUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, min_length=1, max_length=4000)
    category: str | None = Field(default=None, min_length=1, max_length=100)
    location_name: str | None = Field(default=None, min_length=1, max_length=200)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    geofence_radius_m: int | None = Field(default=None, gt=0, le=5000)
    requested_amount: Decimal | None = Field(
        default=None, gt=0, max_digits=20, decimal_places=6
    )
    status: ProjectStatus | None = None


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    beneficiary_id: UUID
    sponsor_id: UUID | None = None
    title: str
    description: str
    category: str
    location_name: str
    latitude: float | None = None
    longitude: float | None = None
    geofence_radius_m: int
    requested_amount: Decimal
    currency: str
    displayed_currency: str
    total_funded: Decimal
    status: ProjectStatus
    solana_project_pda: str | None = None
    ui_state: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime
    updated_at: datetime


class ProjectWhitelistAdd(BaseModel):
    model_config = ConfigDict(extra="forbid")

    supplier_id: UUID
