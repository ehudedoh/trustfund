"""Registre des agents et de leur statut."""

from app.agents.base import BaseAgent


class AgentRegistry:
    def __init__(self, agents: list[BaseAgent]) -> None:
        self._agents = {agent.name: agent for agent in agents}

    def get(self, name: str) -> BaseAgent:
        return self._agents[name]

    def statuses(self) -> list[dict]:
        return [
            {"name": agent.name, "description": agent.description, "active": agent.active}
            for agent in self._agents.values()
        ]
