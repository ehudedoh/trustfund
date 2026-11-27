"""Contrat commun des agents."""

from app.schemas.agents import AgentRequest, AgentResult


class BaseAgent:
    name: str
    description: str
    active: bool

    async def handle(self, request: AgentRequest) -> AgentResult:
        raise NotImplementedError
