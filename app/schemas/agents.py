"""Modèles partagés par les agents."""

from pydantic import BaseModel, Field


class AgentRequest(BaseModel):
    message: str
    user_id: str
    role: str
    locale: str = "fr"
    project_id: str | None = None
    dossier_ids: list[str] = Field(default_factory=list)
    attachments: list[dict] = Field(default_factory=list)
    history: list[dict] = Field(default_factory=list)
    request_id: str = ""


class AgentResult(BaseModel):
    reply: str
    agent_name: str
    tools_used: list[str] = Field(default_factory=list)
    tool_results: list[dict] = Field(default_factory=list)
    requires_human_review: bool = False
    status: str = "ok"
    model: str = ""
    usage: dict | None = None
    sources: list[dict] = Field(default_factory=list)
    notices: list[str] = Field(default_factory=list)
