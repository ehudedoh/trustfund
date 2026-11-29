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
    """Le rôle et l'utilisateur viennent du jeton, pas de ce corps."""

    model_config = ConfigDict(extra="forbid")

    message: str
    session_id: str | None = None
    project_id: str | None = None
    locale: str = "fr"
    attachments: list[Attachment] = Field(default_factory=list)

    @field_validator("message")
    @classmethod
    def not_blank(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Le message est vide.")
        return value.strip()


class UsageOut(BaseModel):
    prompt_tokens: int | None = None
    output_tokens: int | None = None


class SourceOut(BaseModel):
    """Provenance d'un passage. Le texte du document n'est pas renvoyé en entier."""

    document: str
    filename: str = ""
    section: str = ""
    page: int | None = None
    source_type: str = ""
    version: str = ""
    score: float = 0
    collection: str = ""
    article: str = ""
    jurisdiction: str = ""
    instrument: str = ""
    instrument_number: str = ""
    status: str = ""
    authority: str = ""
    country: str = ""
    chapter: str = ""
    adopted_on: str = ""
    published_on: str = ""
    effective_on: str = ""
    amending_reference: str = ""
    source: str = ""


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
    sources: list[SourceOut] = Field(default_factory=list)
    notices: list[str] = Field(default_factory=list)


class AgentStatus(BaseModel):
    name: str
    description: str
    active: bool


class KnowledgeOut(BaseModel):
    documents: int
    passages: int
    embeddings: str


class HealthOut(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    status: str
    demo_mode: bool
    model: str
    agents: list[AgentStatus]
    knowledge: KnowledgeOut | None = None


class DecisionIn(BaseModel):
    """La personne qui décide est celle du jeton signé."""

    model_config = ConfigDict(extra="forbid")

    decision: Literal["confirmed", "false_alarm", "needs_investigation"]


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
