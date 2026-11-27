"""Réaction aux événements du backend. Talk ia prépare des brouillons, il n'envoie rien."""

from app.anomalies.service import apply_chain, context_from_mapping, run_rules
from app.core.config import Settings
from app.demo.data import BY_SIGNATURE
from app.events.templates import drafts_for_event
from app.schemas.api import EventIn
from app.solana.reader import signature_is_valid


async def handle_event(event: EventIn, services) -> dict:
    report = None
    if event.type == "payment_confirmed":
        report = await _payment_report(event, services)
    drafts = drafts_for_event(
        event.type,
        event.dossier_id,
        report.model_dump(mode="json") if report else None,
    )
    return {
        "dossier_id": event.dossier_id,
        "drafts": drafts,
        "anomaly_report": report.model_dump(mode="json") if report else None,
        "dispatched": False,
        "requires_human_review": bool(report and report.requires_human_review) or event.type == "dispute_opened",
        "is_demo": services.settings.demo_mode,
    }


async def _payment_report(event: EventIn, services):
    settings: Settings = services.settings
    base = None
    if settings.demo_mode:
        base = await services.backend.get_dossier(event.dossier_id)
    else:
        base = await services.backend.get_dossier(event.dossier_id)
    if base is None and not event.signature and event.amount is None and event.confidence_score is None:
        from app.anomalies.rules import RuleContext, evaluate

        return evaluate(
            RuleContext(
                dossier_id=event.dossier_id,
                data_source="not_connected",
                amount_tolerance=settings.amount_tolerance,
                confidence_threshold=settings.confidence_threshold,
            )
        )
    data = dict(base or {"dossier_id": event.dossier_id})
    data["dossier_id"] = event.dossier_id
    if event.amount is not None:
        data["expected_amount"] = str(event.amount)
    if event.confidence_score is not None:
        data["confidence_score"] = event.confidence_score
        data["payment_exists"] = True
    if event.signature:
        data["signature"] = event.signature
    source = "demo" if settings.demo_mode else "backend"
    if base is None and not settings.demo_mode:
        source = "backend"
    ctx = context_from_mapping(data, settings, source if base is not None or settings.demo_mode else "backend")
    if base is None and not settings.demo_mode:
        ctx.data_source = "backend"
    if event.signature:
        if settings.demo_mode and event.signature in BY_SIGNATURE:
            demo = BY_SIGNATURE[event.signature]
            ctx.onchain_amount = ctx.onchain_amount if ctx.onchain_amount is not None else _dec(demo["onchain_amount"])
            ctx.onchain_status = ctx.onchain_status or demo["onchain_status"]
            ctx.onchain_destinations = ctx.onchain_destinations or list(demo["onchain_destinations"])
        elif signature_is_valid(event.signature):
            chain = await services.solana.get_transaction(event.signature)
            ctx = apply_chain(ctx, chain)
        else:
            ctx.chain_skip_reason = "invalid_signature"
            ctx.onchain_status = None
    journal = services.journal if ctx.data_source != "not_connected" else None
    report, _ids = run_rules(ctx, journal)
    return report


def _dec(value: str):
    from decimal import Decimal

    return Decimal(value)
