"""Talk ia, seul interlocuteur. Il route vers un module, pas vers un second modèle par défaut."""

from app.agents.antifraud import AntifraudAgent
from app.agents.conversational import ConversationalAgent
from app.agents.document import DocumentAgent
from app.agents.financial import FinancialAgent
from app.agents.intents import detect_intent
from app.agents.registry import AgentRegistry
from app.agents.vision import VisionAgent
from app.core.config import Settings
from app.core.text import fold, redact_secrets, review_required, sanitize_reply
from app.schemas.agents import AgentRequest, AgentResult

_ATTACHMENT = (
    "J'ai bien reçu la pièce jointe. Je ne peux pas encore l'analyser, "
    "et je ne commente pas son contenu. "
)
_DEMO = "Mode démonstration : ces informations sont fictives. "
_CONTENT_CLAIM = ("je vois", "l'image montre", "la photo montre", "le document indique", "la facture indique")


class OrchestratorAgent:
    name = "orchestrator"
    description = "Comprend la demande et choisit un agent actif."
    active = True

    def __init__(self, conversational: ConversationalAgent, antifraud: AntifraudAgent, registry: AgentRegistry):
        self.conversational = conversational
        self.antifraud = antifraud
        self.registry = registry

    async def handle(self, request: AgentRequest) -> AgentResult:
        intent = detect_intent(request.message, request.attachments)
        if intent == "antifraud":
            result = await self.antifraud.handle(request)
        elif intent == "conversational":
            result = await self.conversational.handle(request)
        else:
            result = await self.registry.get(intent).handle(request)
        return self._finish(request, result)

    def _finish(self, request: AgentRequest, result: AgentResult) -> AgentResult:
        settings: Settings = self.conversational.services.settings
        reply = sanitize_reply(result.reply)
        # Les agents documentaire et vision sont les seuls à analyser réellement
        # le contenu d'une pièce jointe. Pour les autres, on ne commente pas.
        if request.attachments and result.agent_name not in {"document", "vision"} and _claims_content(reply):
            reply = ""
        if request.attachments and result.agent_name not in {"document", "vision"}:
            reply = _ATTACHMENT + reply
        reply = redact_secrets(
            reply,
            [settings.gemini_api_key, settings.internal_api_key, settings.backend_api_key],
        )
        reply = _guard_missing_facts(request, result, reply)
        if settings.demo_mode:
            reply = _DEMO + reply
        unavailable = result.status == "not_available"
        result.reply = reply.strip()
        result.requires_human_review = result.requires_human_review or review_required(
            request.message,
            result.tool_results,
            unavailable,
        )
        return result


_FACT_QUESTION = ("statut", "mon dossier", "le dossier", "budget", "preuve", "paiement", "transaction")
_HONEST_GAP = ("pas encore", "n'ai pas", "ne peux pas", "pas d'acces", "pas acces")


def _guard_missing_facts(request: AgentRequest, result: AgentResult, reply: str) -> str:
    """Sans outil et sans donnée, Talk ia ne donne pas un statut."""
    if result.agent_name != "conversational" or result.tools_used:
        return reply
    text = fold(request.message)
    if not any(word in text for word in _FACT_QUESTION):
        return reply
    if any(phrase in fold(reply) for phrase in _HONEST_GAP):
        return reply
    return "Je n'ai pas encore accès à cette information. Je ne donne pas de statut de dossier."


def _claims_content(reply: str) -> bool:
    text = fold(reply)
    return any(hint in text for hint in _CONTENT_CLAIM)


def build_orchestrator(llm, services) -> OrchestratorAgent:
    conversational = ConversationalAgent(llm, services)
    antifraud = AntifraudAgent(llm, services)
    registry = AgentRegistry(
        [
            conversational,
            antifraud,
            DocumentAgent(llm, services),
            VisionAgent(llm, services),
            FinancialAgent(llm, services),
        ]
    )
    return OrchestratorAgent(conversational, antifraud, registry)
