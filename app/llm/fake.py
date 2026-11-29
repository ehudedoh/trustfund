"""Fournisseur utilisé par les tests. Aucun appel réseau."""

from app.core.errors import LLMError
from app.llm.base import LLMProvider, LLMRequest, LLMResponse


class FakeLLMProvider(LLMProvider):
    """Rejoue un scénario, puis répond par une phrase fixe."""

    def __init__(self, script: list | None = None, model: str = "fake-model") -> None:
        self.script = list(script or [])
        self.calls: list[LLMRequest] = []
        self.attachment_calls: list[list] = []
        self.model = model

    async def generate(self, request: LLMRequest) -> LLMResponse:
        self.calls.append(request)
        if request.attachments:
            self.attachment_calls.append(request.attachments)
        if self.script:
            item = self.script.pop(0)
            if isinstance(item, LLMError):
                raise item
            if isinstance(item, Exception):
                raise item
            return item
        return LLMResponse(
            text="Bonjour, je suis Talk ia. Comment puis-je vous aider ?",
            model=self.model,
        )
