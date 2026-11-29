"""Construit un contexte de règles à partir d'un dossier ou d'une lecture Solana."""

from datetime import datetime
from decimal import Decimal

from app.anomalies.rules import AnomalyReport, RuleContext, evaluate
from app.anomalies.journal import AnomalyJournal, new_entry
from app.core.config import Settings
from app.solana.reader import ChainTransaction, total_transferred


def context_from_mapping(data: dict, settings: Settings, data_source: str) -> RuleContext:
    def parse_dt(value):
        if value is None or isinstance(value, datetime):
            return value
        return datetime.fromisoformat(value)

    proofs = data.get("proof_timestamps")
    return RuleContext(
        dossier_id=data["dossier_id"],
        data_source=data_source,
        expected_amount=_decimal(data.get("expected_amount")),
        onchain_amount=_decimal(data.get("onchain_amount")),
        onchain_status=data.get("onchain_status"),
        onchain_destinations=data.get("onchain_destinations"),
        supplier_payment_address=data.get("supplier_payment_address"),
        signature=data.get("signature"),
        signature_other_dossiers=data.get("signature_other_dossiers"),
        tranche_requested_or_paid=data.get("tranche_requested_or_paid"),
        previous_proof_count=data.get("previous_proof_count"),
        proof_timestamps=[parse_dt(item) for item in proofs] if proofs is not None else None,
        order_date=parse_dt(data.get("order_date")),
        confidence_score=data.get("confidence_score"),
        payment_exists=data.get("payment_exists"),
        amount_tolerance=settings.amount_tolerance,
        confidence_threshold=settings.confidence_threshold,
        chain_skip_reason=data.get("chain_skip_reason"),
        document_inconsistencies=data.get("document_inconsistencies"),
        document_duplicate_of=data.get("document_duplicate_of"),
        budget_variance=_decimal(data.get("budget_variance")),
    )


def apply_chain(ctx: RuleContext, chain: ChainTransaction) -> RuleContext:
    """Complète le contexte avec une lecture. N'invente rien si le nœud est muet."""
    updated = ctx.model_copy(deep=True)
    updated.signature = chain.signature
    if chain.status == "unavailable":
        updated.chain_skip_reason = "node_unavailable"
        updated.onchain_status = None
        return updated
    if chain.status == "invalid_signature":
        updated.chain_skip_reason = "invalid_signature"
        updated.onchain_status = None
        return updated
    updated.onchain_status = chain.status
    if chain.status in {"failed", "not_found"}:
        updated.onchain_amount = None
        updated.onchain_destinations = None
        return updated
    amount = total_transferred(chain.transfers)
    if chain.transfers and amount is None:
        updated.chain_skip_reason = "ambiguous_transfers"
        updated.onchain_amount = None
    else:
        updated.onchain_amount = amount
    updated.onchain_destinations = [item.destination for item in chain.transfers if item.destination]
    return updated


def record(journal: AnomalyJournal, report: AnomalyReport) -> list[str]:
    ids = []
    for hit in report.possible_anomalies:
        entry = new_entry(report.dossier_id, hit.rule_id, hit.severity, hit.observed_facts)
        journal.add(entry)
        ids.append(entry.id)
    return ids


def run_rules(ctx: RuleContext, journal: AnomalyJournal | None = None) -> tuple[AnomalyReport, list[str]]:
    report = evaluate(ctx)
    ids = record(journal, report) if journal is not None else []
    return report, ids


def _decimal(value) -> Decimal | None:
    if value is None or isinstance(value, Decimal):
        return value
    return Decimal(str(value))
