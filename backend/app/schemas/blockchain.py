from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class WalletRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    wallet: str = Field(min_length=32, max_length=64)


class WalletsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    beneficiary_wallet: str | None = Field(default=None, min_length=32, max_length=64)
    sponsor_wallet: str | None = Field(default=None, min_length=32, max_length=64)


class SignedTransactionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    signed_transaction: str = Field(min_length=16)
    transaction_id: UUID
