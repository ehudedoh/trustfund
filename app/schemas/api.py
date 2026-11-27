"""Schémas HTTP de Talk ia."""

from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class Attachment(BaseModel):
    type: Literal["image", "document"]
    reference: str | None = None
    url: str | None = None
    filename: str | None = None
    size_bytes: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def has_pointer(self) -> "Attachment":
        if not self.reference and not self.url:
            raise ValueError("Pièce jointe sans référence.")
        return self


class ChatIn(BaseModel):
    message: str
    session_id: str | None = None
    user_id: str = Field(min_length=1, max_length=80)
    role: str
    project_id: str | None = None
    locale: str = "fr"
    attachments: list[Attachment] = Field(default_factory=list)

    @field_validator("message")
    @classmethod
    def not_blank(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Le message est vide.")
        return value.strip()

    @field_validator("role")
    @classmethod
    def known_role(cls, value: str) -> str:
        from app.schemas.roles import canonical_role

        return canonical_role(value)


class UsageOut(BaseModel):
    prompt_tokens: int | None = None
    output_tokens: int | None = None


class ChatOut(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    session_id: str
    reply: str
    model: str
    usage: UsageOut | None = None
    agent_used: str
    tools_used: list[str]
    requires_human_review: bool
    is_demo: bool
    request_id: str


class AgentStatus(BaseModel):
    name: str
    description: str
    active: bool


class HealthOut(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    status: str
    demo_mode: bool
    model: str
    agents: list[AgentStatus]


class DecisionIn(BaseModel):
    decision: Literal["confirmed", "false_alarm", "needs_investigation"]
    role: str
    user_id: str = Field(min_length=1, max_length=80)

    @field_validator("role")
    @classmethod
    def known_role(cls, value: str) -> str:
        from app.schemas.roles import canonical_role

        return canonical_role(value)


class DecisionOut(BaseModel):
    anomaly_id: str
    status: str
    decision: str
    decision_role: str


class EventIn(BaseModel):
    type: Literal[
        "payment_confirmed",
        "proof_submitted",
        "tranche_requested",
        "tranche_validated",
        "dispute_opened",
        "delivery_confirmed",
    ]
    dossier_id: str = Field(min_length=1, max_length=80)
    amount: Decimal | None = None
    currency: str | None = None
    signature: str | None = None
    tranche_id: str | None = None
    confidence_score: float | None = None


class NotificationDraft(BaseModel):
    audience_role: str
    channel: Literal["in_app", "sms", "email"]
    subject: str | None = None
    body: str
    is_alert: bool = False


class EventOut(BaseModel):
    dossier_id: str
    drafts: list[NotificationDraft]
    anomaly_report: dict | None = None
    dispatched: bool = False
    requires_human_review: bool
    is_demo: bool
    request_id: str
