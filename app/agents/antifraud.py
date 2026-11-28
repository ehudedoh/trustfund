"""Agent antifraude. Les règles décident. Le modèle ne fait qu'expliquer, avec filet de sécurité."""

from app.agents.base import BaseAgent
from app.core.text import fold, sanitize_reply
from app.llm.base import LLMMessage, LLMProvider, LLMRequest
from app.prompts.builder import build_system_prompt
from app.schemas.agents import AgentRequest, AgentResult
from app.schemas.roles import PRIVILEGED
from app.tools.builtin import ToolContext, check_dossier, public_summary


class AntifraudAgent(BaseAgent):
    name = "antifraud"
    description = "Signale des anomalies possibles à partir de règles fixes."
    active = True

    def __init__(self, llm: LLMProvider, services) -> None:
        self.llm = llm
        self.services = services

    async def handle(self, request: AgentRequest) -> AgentResult:
        if request.role not in PRIVILEGED:
            return AgentResult(
                reply="Votre dossier fait l'objet d'une vérification.",
                agent_name=self.name,
                model=self.services.settings.talk_ia_model_name,
            )
        dossier_id = request.project_id or _dossier_in_text(request.message)
        if dossier_id and dossier_id not in request.dossier_ids:
            return AgentResult(
                reply="Ce dossier est hors de votre périmètre.",
                agent_name=self.name,
                model=self.services.settings.talk_ia_model_name,
            )
        if not dossier_id:
            return AgentResult(
                reply=(
                    "Il me faut l'identifiant du dossier pour appliquer les règles. "
                    "Je ne devine pas ces données."
                ),
                agent_name=self.name,
                model=self.services.settings.talk_ia_model_name,
            )
        ctx = ToolContext(
            settings=self.services.settings,
            backend=self.services.backend,
            solana=self.services.solana,
            journal=self.services.journal,
            role=request.role,
            project_id=request.project_id,
            request_id=request.request_id,
            dossier_ids=request.dossier_ids,
        )
        report = await check_dossier(ctx, dossier_id)
        grounded = public_summary(report, request.role)
        system = build_system_prompt(request.role, request.locale, self.services.settings.demo_mode)
        system += (
            "\n\nTu expliques uniquement le rapport suivant, en français simple. "
            "Tu n'ajoutes aucun fait. Tu ne portes aucune accusation.\n"
            + grounded
        )
        try:
            response = await self.llm.generate(
                LLMRequest(
                    system=system,
                    messages=[LLMMessage(role="user", content=request.message)],
                )
            )
            reply = sanitize_reply(response.text)
            model = response.model
            usage = response.usage.model_dump() if response.usage else None
        except Exception:
            reply = ""
            model = self.services.settings.talk_ia_model_name
            usage = None
        folded = fold(reply)
        if report.possible_anomalies and "anomalie" not in folded:
            reply = grounded
        if not report.possible_anomalies and "aucune anomalie" not in folded:
            reply = grounded
        return AgentResult(
            reply=reply,
            agent_name=self.name,
            tools_used=["check_anomalies"],
            tool_results=[report.model_dump(mode="json")],
            requires_human_review=report.requires_human_review,
            model=model,
            usage=usage,
        )


def _dossier_in_text(message: str) -> str | None:
    for token in message.replace("?", " ").replace(",", " ").split():
        if token.startswith("demo-") or token.startswith("dossier-"):
            return token.strip(".")
    return None
