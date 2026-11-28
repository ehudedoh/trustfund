from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.models.enums import TransactionStatus, TransactionType


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    tranche_id: UUID | None = None
    sponsor_id: UUID | None = None
    supplier_id: UUID | None = None
    transaction_type: TransactionType
    amount: Decimal
    currency: str
    displayed_amount_fcfa: Decimal | None = None
    solana_signature: str | None = None
    source_wallet: str | None = None
    destination_wallet: str | None = None
    status: TransactionStatus
    confirmed_at: datetime | None = None
    metadata: dict = {}
    created_at: datetime
