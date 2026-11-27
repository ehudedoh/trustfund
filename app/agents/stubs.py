"""Agents déclarés mais non actifs. Ils ne simulent aucune analyse."""

from app.agents.base import BaseAgent
from app.schemas.agents import AgentRequest, AgentResult

_HONEST = (
    "Cette capacité n'est pas encore disponible. "
    "Je peux répondre à vos questions sur TrustFund, "
    "lire une transaction Solana, ou signaler une anomalie possible si votre rôle le permet."
)


class DisabledAgent(BaseAgent):
    def __init__(self, name: str, description: str) -> None:
        self.name = name
        self.description = description
        self.active = False

    async def handle(self, request: AgentRequest) -> AgentResult:
        return AgentResult(
            reply=_HONEST,
            agent_name=self.name,
            status="not_available",
            requires_human_review=True,
        )


def document_agent() -> DisabledAgent:
    return DisabledAgent(
        "document",
        "Plus tard : lire les justificatifs et les reçus déposés dans l'application.",
    )


def vision_agent() -> DisabledAgent:
    return DisabledAgent(
        "vision",
        "Plus tard : examiner les photos prises dans l'application.",
    )


def financial_agent() -> DisabledAgent:
    return DisabledAgent(
        "financial",
        "Plus tard : suivre les budgets et les dépenses d'un dossier.",
    )
