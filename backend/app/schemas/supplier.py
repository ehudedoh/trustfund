from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SupplierCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=200)
    phone: str | None = Field(default=None, max_length=40)
    category: str = Field(min_length=1, max_length=100)
    wallet_address: str = Field(min_length=32, max_length=64)
    is_verified: bool = False
    is_active: bool = True
    verification_method: str | None = Field(default=None, max_length=100)


class SupplierOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    phone: str | None = None
    category: str
    wallet_address: str
    is_verified: bool
    is_active: bool
    verification_method: str | None = None
    created_at: datetime
