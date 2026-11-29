"""Contrats du fournisseur de modèle. Le cœur de Talk ia n'appelle pas Gemini directement."""

from pydantic import BaseModel, Field


class ToolSpec(BaseModel):
    name: str
    description: str
    parameters: dict


class ToolCall(BaseModel):
    name: str
    arguments: dict = Field(default_factory=dict)
    call_id: str | None = None
    thought_signature: str | None = None


class LLMMessage(BaseModel):
    role: str
    content: str = ""
    tool_calls: list[ToolCall] = Field(default_factory=list)
    tool_name: str | None = None


class LLMAttachment(BaseModel):
    """Contenu binaire d'une pièce jointe, déjà récupéré et validé par le cœur.

    Le cœur ne transmet jamais une URL arbitraire au fournisseur : il fournit
    les octets et le type MIME réel. Le fournisseur les envoie au modèle.
    """

    name: str
    mime_type: str
    data: bytes


class LLMRequest(BaseModel):
    system: str
    messages: list[LLMMessage]
    tools: list[ToolSpec] = Field(default_factory=list)
    attachments: list[LLMAttachment] = Field(default_factory=list)


class LLMUsage(BaseModel):
    prompt_tokens: int | None = None
    output_tokens: int | None = None


class LLMResponse(BaseModel):
    text: str = ""
    tool_calls: list[ToolCall] = Field(default_factory=list)
    usage: LLMUsage | None = None
    model: str


class LLMProvider:
    """Interface à implémenter pour remplacer Gemini."""

    async def generate(self, request: LLMRequest) -> LLMResponse:
        raise NotImplementedError
