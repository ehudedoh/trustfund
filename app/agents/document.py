"""Agent documentaire : analyse les justificatifs financiers transmis.

Il récupère les octets via un adaptateur de documents, les valide, les transmet
au modèle, puis applique un contrôle de cohérence déterministe. Il ne certifie
jamais l'authenticité, ne débloque rien, ne signe rien. Sans accès au backend,
il dit clairement que le document n'est pas accessible.
"""

from app.agents.base import BaseAgent
from app.core.errors import LLMError
from app.documents.consistency import check_consistency, document_fingerprint, validate_document
from app.documents.fetcher import DocumentFetchError, _MESSAGES, build_document_fetcher
from app.llm.base import LLMAttachment
from app.schemas.agents import AgentRequest, AgentResult

_DISCLAIMER = (
    "Ceci est une lecture assistée, pas une certification d'authenticité. "
    "Une anomalie éventuelle est une suspicion à vérifier, pas une preuve. "
    "Talk ia ne débloque aucune tranche et ne signe aucune transaction."
)
_NO_DOC = (
    "Je n'ai pas reçu de pièce jointe à analyser. "
    "Déposez une facture, un reçu ou un justificatif, puis demandez l'analyse."
)


class DocumentAgent(BaseAgent):
    name = "document"
    description = "Analyse les justificatifs financiers (factures, reçus, tickets)."
    active = True

    def __init__(self, llm, services) -> None:
        self.llm = llm
        self.services = services

    async def handle(self, request: AgentRequest) -> AgentResult:
        settings = self.services.settings
        model = settings.talk_ia_model_name
        documents = [item for item in request.attachments if _is_document(item)]
        if not documents:
            return AgentResult(
                reply=_NO_DOC,
                agent_name=self.name,
                status="missing_data",
                requires_human_review=True,
                model=model,
            )

        fetcher = getattr(self.services, "document_fetcher", None) or build_document_fetcher(settings)
        attachments: list[LLMAttachment] = []
        for item in documents:
            reference = item.get("reference") or ""
            try:
                document = await fetcher.fetch(reference, request.dossier_ids)
                validate_document(document, settings.max_attachment_bytes)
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
                    name=document.filename,
                    mime_type=document.mime_type,
                    data=document.data,
                )
            )

        tool_results: list[dict] = []
        replies: list[str] = []
        requires_review = False

        for attachment in attachments:
            try:
                extracted = await self._extract_one(attachment, model)
            except LLMError as exc:
                return AgentResult(
                    reply="Je n'ai pas pu analyser ce document pour le moment. " + exc.public_message,
                    agent_name=self.name,
                    status="unavailable",
                    requires_human_review=True,
                    model=model,
                )

            report = check_consistency(extracted)
            fingerprint = document_fingerprint(extracted)
            duplicate = _find_duplicate(self.services.memory, request.user_id, fingerprint)
            _remember_fingerprint(self.services.memory, request.user_id, fingerprint, attachment.name)
            replies.append(_render(extracted, report, duplicate))
            if report["inconsistencies"] or report["missing"] or report["uncertain"] or duplicate:
                requires_review = True
            tool_results.append(
                {
                    "status": "ok",
                    "document": attachment.name,
                    "fingerprint": fingerprint,
                    "duplicate_of": duplicate,
                    "extracted": extracted,
                    "consistency": report,
                }
            )

        return AgentResult(
            reply="\n\n".join(replies),
            agent_name=self.name,
            tools_used=["analyze_receipt"],
            tool_results=tool_results,
            requires_human_review=requires_review,
            model=model,
        )

    async def _extract_one(self, attachment: LLMAttachment, model: str) -> dict:
        from app.documents.extract import extract_fields

        return await extract_fields(self.llm, attachment, model)


def _is_document(item: dict) -> bool:
    kind = item.get("type") if isinstance(item, dict) else getattr(item, "type", None)
    return kind == "document"


def _find_duplicate(memory, user_id: str, fingerprint: str) -> str | None:
    seen = memory.read(user_id).get("document_fingerprints") or {}
    return seen.get(fingerprint)


def _remember_fingerprint(memory, user_id: str, fingerprint: str, document: str) -> None:
    seen = dict(memory.read(user_id).get("document_fingerprints") or {})
    seen.setdefault(fingerprint, document or "un document précédent")
    memory.remember(user_id, "document_fingerprints", seen)


def _render(extracted: dict, report: dict, duplicate: str | None) -> str:
    lines: list[str] = ["Voici ce que j'ai lu dans le justificatif."]
    supplier = extracted.get("supplier")
    date = extracted.get("date")
    number = extracted.get("invoice_number")
    currency = extracted.get("currency")
    total = extracted.get("total")
    if supplier:
        lines.append(f"Fournisseur : {supplier}.")
    if date:
        lines.append(f"Date : {date}.")
    if number:
        lines.append(f"Numéro : {number}.")
    if total is not None:
        lines.append(f"Total indiqué : {total} {currency or ''}".strip() + ".")
    if report["identified"]:
        lines.append("Correctement identifié : " + ", ".join(report["identified"]) + ".")
    if report["missing"]:
        lines.append("Informations manquantes : " + ", ".join(report["missing"]) + ".")
    if report["uncertain"]:
        lines.append("Éléments incertains ou illisibles : " + " ".join(report["uncertain"]))
    for issue in report["inconsistencies"]:
        lines.append(issue)
    if duplicate:
        lines.append(
            f"Anomalie possible : ce justificatif pourrait être un doublon de {duplicate}. "
            "Vérification humaine recommandée."
        )
    if report["inconsistencies"] or report["missing"] or report["uncertain"] or duplicate:
        lines.append("Vérification humaine recommandée.")
    lines.append(_DISCLAIMER)
    return " ".join(line for line in lines if line)