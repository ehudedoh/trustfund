"""Agent financier : analyse déterministe des budgets, tranches et écarts.

Aucun calcul n'est confié au LLM : les montants et écarts sont calculés en Decimal
à partir des données fournies par le backend et/ou l'observation Solana en lecture seule.
Talk ia ne débloque jamais de fonds et ne calcule pas de score de confiance.
"""

from decimal import Decimal, InvalidOperation

from app.agents.base import BaseAgent
from app.core.text import fold
from app.schemas.agents import AgentRequest, AgentResult
from app.solana.reader import total_transferred

_NO_DOSSIER = (
    "Il me faut l'identifiant du dossier pour analyser son budget et ses tranches. "
    "Je ne devine pas ces données."
)
_OUTSIDE_SCOPE = "Ce dossier est hors de votre périmètre."
_NOT_CONNECTED = (
    "L'accès aux données financières du backend TrustFund n'est pas encore connecté. "
    "Je ne peux pas consulter ce budget pour le moment."
)
_DISCLAIMER = (
    "Ceci est une analyse financière descriptive. "
    "Talk ia ne débloque aucune tranche et ne modifie aucun budget."
)


class FinancialAgent(BaseAgent):
    name = "financial"
    description = "Analyse les budgets, tranches de financement et écarts financiers."
    active = True

    def __init__(self, llm, services) -> None:
        self.llm = llm
        self.services = services

    async def handle(self, request: AgentRequest) -> AgentResult:
        settings = self.services.settings
        model = settings.talk_ia_model_name
        dossier_id = request.project_id or _dossier_in_text(request.message, request.dossier_ids)
        if not dossier_id:
            return AgentResult(
                reply=_NO_DOSSIER,
                agent_name=self.name,
                status="missing_data",
                requires_human_review=True,
                model=model,
            )
        if dossier_id not in request.dossier_ids:
            return AgentResult(
                reply=_OUTSIDE_SCOPE,
                agent_name=self.name,
                status="error",
                requires_human_review=False,
                model=model,
            )

        backend = self.services.backend
        dossier = await backend.get_dossier(dossier_id)
        budget = await backend.get_project_budget(dossier_id)
        funding = await backend.get_funding_status(dossier_id)
        proofs = await backend.get_submitted_proofs(dossier_id)

        if dossier is None and budget.get("status") == "not_connected":
            return AgentResult(
                reply=_NOT_CONNECTED,
                agent_name=self.name,
                status="not_available",
                tools_used=["get_project_budget"],
                tool_results=[budget],
                requires_human_review=True,
                model=model,
            )

        if dossier is None and budget.get("status") == "not_found":
            return AgentResult(
                reply=f"Le dossier {dossier_id} est introuvable.",
                agent_name=self.name,
                status="error",
                requires_human_review=True,
                model=model,
            )

        merged = _merge_financial_data(dossier_id, dossier, budget, funding, proofs)
        if merged["onchain_amount"] is None and merged.get("signature") and not settings.demo_mode:
            chain = await self.services.solana.get_transaction(merged["signature"])
            if chain.status not in {"unavailable", "invalid_signature", "failed", "not_found"}:
                merged["onchain_amount"] = total_transferred(chain.transfers)
                merged["onchain_status"] = chain.status

        analysis = analyze_financials(
            merged,
            tolerance=settings.amount_tolerance,
            confidence_threshold=settings.confidence_threshold,
        )
        reply = _render_financial_report(analysis)
        return AgentResult(
            reply=reply,
            agent_name=self.name,
            tools_used=["get_project_budget", "get_funding_status", "get_submitted_proofs"],
            tool_results=[{"status": "ok", "financial_analysis": analysis}],
            requires_human_review=analysis["requires_human_review"],
            model=model,
        )


def analyze_financials(
    data: dict,
    *,
    tolerance: Decimal = Decimal("0.01"),
    confidence_threshold: float = 80.0,
) -> dict:
    """Calcule les écarts et signale les situations financières inhabituelles."""
    expected = _to_decimal(data.get("expected_amount"))
    onchain = _to_decimal(data.get("onchain_amount"))
    stage = data.get("stage")
    frozen = bool(data.get("frozen")) or stage == "frozen"
    proof_count = data.get("previous_proof_count")
    tranche_requested = bool(data.get("tranche_requested_or_paid"))
    confidence = data.get("confidence_score")

    variance: Decimal | None = None
    variance_pct: float | None = None
    flags: list[str] = []

    if expected is not None and onchain is not None:
        variance = onchain - expected
        if expected > Decimal("0"):
            variance_pct = float((abs(variance) / expected) * Decimal("100"))
        if abs(variance) > tolerance:
            flags.append(
                f"Anomalie possible : écart de {variance} {data.get('asset') or ''} "
                f"entre le montant attendu ({expected}) et le montant observé ({onchain})."
            )

    if frozen:
        flags.append("Dossier gelé (frozen) : un litige est ouvert, aucune tranche ne doit être débloquée.")

    if tranche_requested and proof_count == 0:
        flags.append(
            "Anomalie possible : une tranche est demandée ou payée sans preuve justificative préalable."
        )

    if confidence is not None and float(confidence) < float(confidence_threshold):
        flags.append(
            f"Score de confiance backend ({confidence}) inférieur au seuil ({confidence_threshold:g} %)."
        )

    return {
        "dossier_id": data.get("dossier_id"),
        "title": data.get("title"),
        "stage": stage,
        "frozen": frozen,
        "asset": data.get("asset"),
        "expected_amount": str(expected) if expected is not None else None,
        "display_amount_fcfa": data.get("display_amount_fcfa"),
        "onchain_amount": str(onchain) if onchain is not None else None,
        "variance": str(variance) if variance is not None else None,
        "variance_percent": round(variance_pct, 2) if variance_pct is not None else None,
        "previous_proof_count": proof_count,
        "confidence_score": confidence,
        "flags": flags,
        "requires_human_review": bool(flags),
    }


def _merge_financial_data(
    dossier_id: str,
    dossier: dict | None,
    budget: dict,
    funding: dict,
    proofs: dict,
) -> dict:
    base = dict(dossier or {})
    base.setdefault("dossier_id", dossier_id)
    for source in (budget, funding, proofs):
        if isinstance(source, dict) and source.get("status") == "ok":
            for key, value in source.items():
                if key not in {"status", "demo", "project_id"} and value is not None:
                    base.setdefault(key, value)
    return base


def _to_decimal(value) -> Decimal | None:
    if value is None or value == "":
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None


def _dossier_in_text(message: str, allowed_dossiers: list[str]) -> str | None:
    text = fold(message)
    for dossier_id in allowed_dossiers:
        if fold(dossier_id) in text:
            return dossier_id
    for token in text.split():
        cleaned = token.strip(".,;:!?()[]{}\"'")
        if "-" in cleaned and len(cleaned) >= 4:
            return cleaned
    return None


def _render_financial_report(analysis: dict) -> str:
    parts = [f"Analyse financière du dossier {analysis['dossier_id']}."]
    if analysis.get("title"):
        parts.append(f"Projet : {analysis['title']}.")
    if analysis.get("stage"):
        parts.append(f"Étape : {analysis['stage']}.")
    if analysis.get("expected_amount") is not None:
        asset = analysis.get("asset") or ""
        fcfa = f" ({analysis['display_amount_fcfa']} FCFA)" if analysis.get("display_amount_fcfa") else ""
        parts.append(f"Montant prévu : {analysis['expected_amount']} {asset}{fcfa}.".strip())
    if analysis.get("onchain_amount") is not None:
        asset = analysis.get("asset") or ""
        parts.append(f"Montant observé : {analysis['onchain_amount']} {asset}.".strip())
    if analysis.get("variance") is not None:
        parts.append(f"Écart calculé : {analysis['variance']} ({analysis['variance_percent']} %).")
    if analysis.get("previous_proof_count") is not None:
        parts.append(f"Preuves déposées : {analysis['previous_proof_count']}.")
    for flag in analysis.get("flags") or []:
        parts.append(flag)
    if analysis.get("requires_human_review"):
        parts.append("Vérification humaine recommandée.")
    parts.append(_DISCLAIMER)
    return " ".join(parts)
