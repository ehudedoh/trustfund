"""Moteur de règles déterministe. Aucune donnée manquante n'est devinée."""

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


RULE_IDS = (
    "R01_amount_mismatch",
    "R02_recipient_mismatch",
    "R03_tx_failed_or_missing",
    "R04_signature_reused",
    "R05_tranche_without_proof",
    "R06_proof_before_order",
    "R07_payment_with_low_score",
)

EXTENDED_RULE_IDS = (
    "R08_document_inconsistency",
    "R09_document_duplicate",
    "R10_financial_variance",
)

DISCLAIMER = (
    "Ce rapport signale des anomalies possibles à partir de règles fixes. "
    "Il n'établit aucune certitude et ne remplace pas une vérification humaine."
)


class RuleContext(BaseModel):
    dossier_id: str
    data_source: str = "backend"
    expected_amount: Decimal | None = None
    onchain_amount: Decimal | None = None
    onchain_status: str | None = None
    onchain_destinations: list[str] | None = None
    supplier_payment_address: str | None = None
    signature: str | None = None
    signature_other_dossiers: list[str] | None = None
    tranche_requested_or_paid: bool | None = None
    previous_proof_count: int | None = None
    proof_timestamps: list[datetime] | None = None
    order_date: datetime | None = None
    confidence_score: float | None = None
    payment_exists: bool | None = None
    amount_tolerance: Decimal = Decimal("0.01")
    confidence_threshold: float = 80
    chain_skip_reason: str | None = None
    document_inconsistencies: list[str] | None = None
    document_duplicate_of: str | None = None
    budget_variance: Decimal | None = None


class AnomalyHit(BaseModel):
    rule_id: str
    severity: str
    message: str
    observed_facts: dict


class RuleSkip(BaseModel):
    rule_id: str
    reason: str


class AnomalyReport(BaseModel):
    dossier_id: str
    observed_facts: dict
    possible_anomalies: list[AnomalyHit] = Field(default_factory=list)
    rules_skipped: list[RuleSkip] = Field(default_factory=list)
    requires_human_review: bool
    disclaimer: str = DISCLAIMER
    demo: bool = False


def evaluate(ctx: RuleContext) -> AnomalyReport:
    """Compare des faits déjà fournis. Une entrée absente fait ignorer la règle."""
    hits: list[AnomalyHit] = []
    skipped: list[RuleSkip] = []
    if ctx.data_source == "not_connected":
        for rule_id in RULE_IDS:
            skipped.append(RuleSkip(rule_id=rule_id, reason="not_connected"))
        return _report(ctx, hits, skipped)

    _rule_amount(ctx, hits, skipped)
    _rule_recipient(ctx, hits, skipped)
    _rule_tx(ctx, hits, skipped)
    _rule_reused(ctx, hits, skipped)
    _rule_proof(ctx, hits, skipped)
    _rule_dates(ctx, hits, skipped)
    _rule_score(ctx, hits, skipped)
    _rule_document_inconsistency(ctx, hits)
    _rule_document_duplicate(ctx, hits)
    _rule_financial_variance(ctx, hits)
    return _report(ctx, hits, skipped)


def _report(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> AnomalyReport:
    facts = {}
    for key, value in ctx.model_dump(mode="json").items():
        if value is not None and key not in {"amount_tolerance", "confidence_threshold"}:
            facts[key] = value
    return AnomalyReport(
        dossier_id=ctx.dossier_id,
        observed_facts=facts,
        possible_anomalies=hits,
        rules_skipped=skipped,
        requires_human_review=bool(hits),
        demo=ctx.data_source == "demo",
    )


def _skip(bucket: list[RuleSkip], rule_id: str, reason: str) -> None:
    bucket.append(RuleSkip(rule_id=rule_id, reason=reason))


def _hit(bucket: list[AnomalyHit], rule_id: str, severity: str, message: str, facts: dict) -> None:
    bucket.append(AnomalyHit(rule_id=rule_id, severity=severity, message=message, observed_facts=facts))


def _rule_amount(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R01_amount_mismatch"
    if ctx.onchain_amount is None and ctx.chain_skip_reason:
        _skip(skipped, rule, ctx.chain_skip_reason)
        return
    if ctx.expected_amount is None or ctx.onchain_amount is None:
        _skip(skipped, rule, "missing_data")
        return
    gap = abs(ctx.onchain_amount - ctx.expected_amount)
    if gap > ctx.amount_tolerance:
        _hit(
            hits,
            rule,
            "high",
            (
                "Anomalie possible : le montant transféré observé "
                f"({ctx.onchain_amount}) diffère du montant attendu ({ctx.expected_amount}), "
                f"au-delà de la tolérance ({ctx.amount_tolerance}). "
                "Vérification humaine recommandée."
            ),
            {
                "expected_amount": str(ctx.expected_amount),
                "onchain_amount": str(ctx.onchain_amount),
                "tolerance": str(ctx.amount_tolerance),
            },
        )


def _rule_recipient(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R02_recipient_mismatch"
    if ctx.onchain_status in {"failed", "not_found"}:
        _skip(skipped, rule, "transaction_not_usable")
        return
    if not ctx.onchain_destinations and ctx.chain_skip_reason:
        _skip(skipped, rule, ctx.chain_skip_reason)
        return
    if not ctx.supplier_payment_address or ctx.onchain_destinations is None:
        _skip(skipped, rule, "missing_data")
        return
    observed = set(ctx.onchain_destinations)
    if observed != {ctx.supplier_payment_address}:
        _hit(
            hits,
            rule,
            "high",
            (
                "Anomalie possible : le destinataire observé sur la chaîne "
                f"({', '.join(ctx.onchain_destinations) or 'aucun'}) n'est pas l'adresse "
                f"enregistrée du fournisseur ({ctx.supplier_payment_address}). "
                "Vérification humaine recommandée."
            ),
            {
                "supplier_payment_address": ctx.supplier_payment_address,
                "onchain_destinations": list(ctx.onchain_destinations),
            },
        )


def _rule_tx(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R03_tx_failed_or_missing"
    if ctx.signature is None and ctx.onchain_status is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.onchain_status is None and ctx.chain_skip_reason:
        _skip(skipped, rule, ctx.chain_skip_reason)
        return
    if ctx.onchain_status is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.onchain_status in {"failed", "not_found"}:
        label = "échoué" if ctx.onchain_status == "failed" else "introuvable"
        _hit(
            hits,
            rule,
            "high",
            (
                f"Anomalie possible : la transaction est {label}. "
                "Vérification humaine recommandée."
            ),
            {"onchain_status": ctx.onchain_status, "signature": ctx.signature},
        )


def _rule_reused(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R04_signature_reused"
    if ctx.signature is None or ctx.signature_other_dossiers is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.signature_other_dossiers:
        _hit(
            hits,
            rule,
            "high",
            (
                "Anomalie possible : cette signature est aussi associée à un autre dossier "
                f"({', '.join(ctx.signature_other_dossiers)}). "
                "Vérification humaine recommandée."
            ),
            {
                "signature": ctx.signature,
                "other_dossiers": list(ctx.signature_other_dossiers),
            },
        )


def _rule_proof(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R05_tranche_without_proof"
    if ctx.tranche_requested_or_paid is None or ctx.previous_proof_count is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.tranche_requested_or_paid and ctx.previous_proof_count == 0:
        _hit(
            hits,
            rule,
            "medium",
            (
                "Anomalie possible : une tranche est demandée ou payée alors que la précédente "
                "n'a aucune preuve. Vérification humaine recommandée."
            ),
            {"previous_proof_count": 0, "tranche_requested_or_paid": True},
        )


def _rule_dates(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R06_proof_before_order"
    if ctx.order_date is None or ctx.proof_timestamps is None:
        _skip(skipped, rule, "missing_data")
        return
    early = [item.isoformat() for item in ctx.proof_timestamps if item < ctx.order_date]
    if early:
        _hit(
            hits,
            rule,
            "medium",
            (
                "Anomalie possible : une preuve est horodatée avant la date de commande. "
                "Vérification humaine recommandée."
            ),
            {"order_date": ctx.order_date.isoformat(), "early_proofs": early},
        )


def _rule_score(ctx: RuleContext, hits: list[AnomalyHit], skipped: list[RuleSkip]) -> None:
    rule = "R07_payment_with_low_score"
    if ctx.payment_exists is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.payment_exists and ctx.confidence_score is None:
        _skip(skipped, rule, "missing_data")
        return
    if ctx.payment_exists and ctx.confidence_score is not None and ctx.confidence_score < ctx.confidence_threshold:
        _hit(
            hits,
            rule,
            "high",
            (
                "Anomalie possible : un paiement existe alors que le score de confiance "
                f"fourni par le backend ({ctx.confidence_score}) est inférieur au seuil "
                f"de {ctx.confidence_threshold:g} %. Talk ia n'a pas calculé ce score. "
                "Vérification humaine recommandée."
            ),
            {
                "confidence_score": ctx.confidence_score,
                "threshold": ctx.confidence_threshold,
            },
        )


def _rule_document_inconsistency(ctx: RuleContext, hits: list[AnomalyHit]) -> None:
    if not ctx.document_inconsistencies:
        return
    _hit(
        hits,
        "R08_document_inconsistency",
        "medium",
        (
            "Anomalie possible : des incohérences ont été relevées dans les justificatifs "
            "analysés. Vérification humaine recommandée."
        ),
        {"inconsistencies": ctx.document_inconsistencies},
    )


def _rule_document_duplicate(ctx: RuleContext, hits: list[AnomalyHit]) -> None:
    if not ctx.document_duplicate_of:
        return
    _hit(
        hits,
        "R09_document_duplicate",
        "high",
        (
            f"Anomalie possible : un justificatif pourrait être un doublon de "
            f"{ctx.document_duplicate_of}. Vérification humaine recommandée."
        ),
        {"duplicate_of": ctx.document_duplicate_of},
    )


def _rule_financial_variance(ctx: RuleContext, hits: list[AnomalyHit]) -> None:
    if ctx.budget_variance is None:
        return
    if abs(ctx.budget_variance) > ctx.amount_tolerance:
        _hit(
            hits,
            "R10_financial_variance",
            "medium",
            (
                f"Anomalie possible : écart budgétaire détecté ({ctx.budget_variance}) "
                f"au-delà de la tolérance ({ctx.amount_tolerance}). Vérification humaine recommandée."
            ),
            {
                "budget_variance": str(ctx.budget_variance),
                "tolerance": str(ctx.amount_tolerance),
            },
        )
