"""Agent conversationnel : boucle d'outils bornée."""

import json

from app.agents.base import BaseAgent
from app.core.errors import LLMError
from app.llm.base import LLMMessage, LLMProvider, LLMRequest, ToolSpec
from app.prompts.builder import build_system_prompt
from app.rag.service import get_knowledge
from app.schemas.agents import AgentRequest, AgentResult
from app.tools.builtin import ToolContext, build_registry


class ConversationalAgent(BaseAgent):
    name = "conversational"
    description = "Dialogue, questions sur TrustFund, outils autorisés pour le rôle."
    active = True

    def __init__(self, llm: LLMProvider, services) -> None:
        self.llm = llm
        self.services = services

    async def handle(self, request: AgentRequest) -> AgentResult:
        settings = self.services.settings
        ctx = ToolContext(
            settings=settings,
            backend=self.services.backend,
            solana=self.services.solana,
            journal=self.services.journal,
            role=request.role,
            project_id=request.project_id,
            request_id=request.request_id,
            dossier_ids=request.dossier_ids,
        )
        registry = build_registry(ctx)
        specs = [ToolSpec.model_validate(item) for item in registry.specs_for(request.role)]
        system = build_system_prompt(request.role, request.locale, settings.demo_mode)
        grounding = await get_knowledge().ground(request.message, settings)
        if grounding.prompt_block:
            system += "\n\n" + grounding.prompt_block
        if request.attachments:
            system += (
                "\n\nUne pièce jointe est présente. Tu ne la vois pas. "
                "Ne décris pas son contenu."
            )
        messages = _window(request.history, settings.max_history_messages)
        tools_used: list[str] = []
        tool_results: list[dict] = []
        usage = None
        model = settings.talk_ia_model_name
        for _turn in range(settings.max_tool_iterations):
            response = await self.llm.generate(
                LLMRequest(system=system, messages=messages, tools=specs)
            )
            model = response.model or model
            if response.usage:
                usage = response.usage.model_dump()
            if not response.tool_calls:
                return AgentResult(
                    reply=response.text,
                    agent_name=self.name,
                    tools_used=tools_used,
                    tool_results=tool_results,
                    model=model,
                    usage=usage,
                    sources=grounding.sources(),
                    notices=grounding.notice_codes(),
                )
            messages.append(
                LLMMessage(role="assistant", content=response.text, tool_calls=response.tool_calls)
            )
            for call in response.tool_calls:
                result = await registry.execute(
                    call.name, request.role, call.arguments, request.request_id
                )
                if result.get("status") not in {"unknown", "forbidden", "error", "invalid_arguments"}:
                    if result.get("error") != "unknown_tool" and result.get("status") != "forbidden":
                        tools_used.append(call.name)
                if result.get("status") == "ok" or result.get("status") in {
                    "not_connected",
                    "not_available",
                    "not_found",
                    "missing_data",
                    "unavailable",
                    "invalid_signature",
                }:
                    if call.name not in tools_used:
                        tools_used.append(call.name)
                tool_results.append(result)
                messages.append(
                    LLMMessage(
                        role="tool",
                        tool_name=call.name,
                        content=json.dumps(result, ensure_ascii=False, default=str),
                    )
                )
        return AgentResult(
            reply=(
                "Je n'ai pas pu terminer cette demande dans la limite prévue. "
                "Une vérification humaine est recommandée."
            ),
            agent_name=self.name,
            tools_used=tools_used,
            tool_results=tool_results,
            requires_human_review=True,
            model=model,
            usage=usage,
            sources=grounding.sources(),
            notices=grounding.notice_codes(),
        )


def _window(history: list[dict], limit: int) -> list[LLMMessage]:
    selected = history[-limit:] if limit else history
    return [
        LLMMessage(role=item["role"], content=item["content"])
        for item in selected
        if item.get("role") in {"user", "assistant"}
    ]
