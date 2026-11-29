"""Agent vision : analyse des photographies et preuves visuelles de projets.

Il récupère les octets via l'adaptateur sécurisé, vérifie qu'il s'agit bien d'une
image valide, compare éventuellement avec la description du dossier autorisé, puis
interroge le modèle multimodal. Il ne prétend jamais prouver une fraude uniquement
à partir d'une image et signale les cas nécessitant une vérification humaine.
"""

import json

from app.agents.base import BaseAgent
from app.core.errors import LLMError
from app.documents.fetcher import DocumentFetchError, _MESSAGES, build_document_fetcher
from app.llm.base import LLMAttachment, LLMMessage, LLMProvider, LLMRequest
from app.schemas.agents import AgentRequest, AgentResult

IMAGE_MIME = {"image/jpeg", "image/png", "image/webp"}
_JPEG_MAGIC = b"\xff\xd8\xff"
_PNG_MAGIC = b"\x89PNG\r\n\x1a\n"

_NO_IMAGE = (
    "Je n'ai pas reçu d'image à analyser. "
    "Déposez une photographie ou preuve visuelle, puis demandez son analyse."
)
_DISCLAIMER = (
    "Ceci est une observation visuelle assistée, pas une preuve d'anomalie ni une "
    "certification d'authenticité. Vérification humaine recommandée pour toute décision."
)

_VISION_PROMPT = """Tu es Lia, l'assistant de TrustFund. Tu analyses une photographie ou preuve visuelle liée à un projet.

Règles absolues :
- Tu décris uniquement ce qui est réellement visible dans l'image.
- Tu ne prétends JAMAIS prouver une fraude uniquement à partir d'une image.
- Tu ne débloques aucun fonds, n'autorises aucun paiement, ne portes aucune accusation.
- Si un élément est flou, coupé, sombre ou ambigu, indique-le dans "uncertain".
- Si une description de projet est fournie, compare objectivement ce qui est visible avec cette description.

Réponds UNIQUEMENT par un objet JSON valide avec ces clés :
{
  "scene_type": string (ex. "chantier", "equipement", "livraison", "evenement", "autre"),
  "observed_elements": [ liste courte d'éléments visibles ],
  "matches_description": true | false | null,
  "visual_inconsistencies": [ phrases commençant par "anomalie possible : ..." si un écart objectif existe ],
  "uncertain": [ phrases décrivant ce qui est flou, ambigu ou impossible à vérifier sur l'image ],
  "summary": string (résumé neutre en 1 ou 2 phrases en français)
}
"""


def validate_image(data: bytes, mime_type: str, max_bytes: int) -> None:
    """Valide qu'une pièce jointe vision est bien une image supportée."""
    if not data:
        raise DocumentFetchError("unreadable")
    if len(data) > max_bytes:
        raise DocumentFetchError("too_large")
    mime = (mime_type or "").split(";")[0].strip().lower()
    if mime not in IMAGE_MIME:
        raise DocumentFetchError("invalid_format")
    if mime == "image/jpeg" and not data.startswith(_JPEG_MAGIC):
        raise DocumentFetchError("unreadable")
    if mime == "image/png" and not data.startswith(_PNG_MAGIC):
        raise DocumentFetchError("unreadable")
    if mime == "image/webp" and not (
        len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    ):
        raise DocumentFetchError("unreadable")


class VisionAgent(BaseAgent):
    name = "vision"
    description = "Analyse les photographies et preuves visuelles de projets."
    active = True

    def __init__(self, llm: LLMProvider, services) -> None:
        self.llm = llm
        self.services = services

    async def handle(self, request: AgentRequest) -> AgentResult:
        settings = self.services.settings
        model = settings.talk_ia_model_name
        images = [item for item in request.attachments if _is_image(item)]
        if not images:
            return AgentResult(
                reply=_NO_IMAGE,
                agent_name=self.name,
                status="missing_data",
                requires_human_review=True,
                model=model,
            )

        fetcher = getattr(self.services, "document_fetcher", None) or build_document_fetcher(settings)
        attachments: list[LLMAttachment] = []
        for item in images:
            reference = item.get("reference") or ""
            try:
                fetched = await fetcher.fetch(reference, request.dossier_ids)
                validate_image(fetched.data, fetched.mime_type, settings.max_attachment_bytes)
            except DocumentFetchError as exc:
                return AgentResult(
                    reply=_MESSAGES.get(exc.code, _MESSAGES["not_connected"]),
                    agent_name=self.name,
                    status="not_available" if exc.code == "not_connected" else "error",
                    requires_human_review=True,
                    model=model,
                )
            attachments.append(
                LLMAttachment(
                    name=fetched.filename,
                    mime_type=fetched.mime_type,
                    data=fetched.data,
                )
            )

        project_context = await _project_description(self.services.backend, request.project_id, request.dossier_ids)
        prompt_text = "Analyse cette preuve visuelle et renvoie le JSON demandé."
        if project_context:
            prompt_text += f"\n\nDescription du dossier : {project_context}"

        tool_results: list[dict] = []
        replies: list[str] = []
        requires_review = True
        for attachment in attachments:
            try:
                parsed = await self._analyze_one(attachment, prompt_text)
            except LLMError as exc:
                return AgentResult(
                    reply="Je n'ai pas pu analyser cette image pour le moment. " + exc.public_message,
                    agent_name=self.name,
                    status="unavailable",
                    requires_human_review=True,
                    model=model,
                )
            replies.append(_render_vision(attachment.name, parsed))
            tool_results.append(
                {
                    "status": "ok",
                    "image": attachment.name,
                    "analysis": parsed,
                }
            )

        return AgentResult(
            reply="\n\n".join(replies),
            agent_name=self.name,
            tools_used=["analyze_vision_proof"],
            tool_results=tool_results,
            requires_human_review=requires_review,
            model=model,
        )

    async def _analyze_one(self, attachment: LLMAttachment, prompt_text: str) -> dict:
        response = await self.llm.generate(
            LLMRequest(
                system=_VISION_PROMPT,
                messages=[LLMMessage(role="user", content=prompt_text)],
                attachments=[attachment],
            )
        )
        return _parse_json(response.text)


def _is_image(item: dict) -> bool:
    kind = item.get("type") if isinstance(item, dict) else getattr(item, "type", None)
    return kind == "image"


async def _project_description(backend, project_id: str | None, dossier_ids: list[str]) -> str:
    if not project_id or project_id not in dossier_ids:
        return ""
    details = await backend.get_project_details(project_id)
    if not isinstance(details, dict) or details.get("status") != "ok":
        return ""
    title = details.get("title") or ""
    summary = details.get("summary") or ""
    return f"{title} — {summary}".strip(" —")


def _parse_json(text: str) -> dict:
    stripped = (text or "").strip()
    start = stripped.find("{")
    end = stripped.rfind("}")
    if start < 0 or end <= start:
        raise LLMError("empty")
    try:
        loaded = json.loads(stripped[start : end + 1])
    except json.JSONDecodeError:
        raise LLMError("empty") from None
    if not isinstance(loaded, dict):
        raise LLMError("empty")
    return loaded


def _render_vision(filename: str, parsed: dict) -> str:
    lines = [f"Observation visuelle ({filename}) :"]
    if parsed.get("summary"):
        lines.append(str(parsed["summary"]))
    elements = parsed.get("observed_elements") or []
    if elements:
        lines.append("Éléments observés : " + ", ".join(str(e) for e in elements) + ".")
    if parsed.get("matches_description") is False:
        lines.append("Anomalie possible : l'image semble diverger de la description disponible.")
    for issue in parsed.get("visual_inconsistencies") or []:
        lines.append(str(issue))
    for item in parsed.get("uncertain") or []:
        lines.append("Élément incertain : " + str(item))
    lines.append(_DISCLAIMER)
    return " ".join(lines)
