"""Dossiers fictifs. Ils ne sont jamais des données réelles de TrustFund."""

from app.solana.reader import signature_is_valid


def _signature(prefix: str) -> str:
    value = (prefix + ("x" * 88))[:88]
    if not signature_is_valid(value):
        raise RuntimeError("Signature de démonstration invalide.")
    return value


EVENT_SIG = _signature("DemoEvent")
FERME_SIG = _signature("DemoFerme")
CAMPUS_SIG = _signature("DemoCampus")

DOSSIERS: dict[str, dict] = {
    "demo-event": {
        "dossier_id": "demo-event",
        "title": "Sponsoring d'un événement",
        "stage": "Tranche 1 en cours",
        "summary": "Un financeur sponsorise un événement. Les preuves de la première tranche sont présentes.",
        "expected_amount": "1000.00",
        "asset": "USDC",
        "display_amount_fcfa": "600000 FCFA affichés, paiement en USDC",
        "supplier_payment_address": "FournisseurEvent111",
        "order_date": "2026-01-10T00:00:00+00:00",
        "confidence_score": 92,
        "tranche_requested_or_paid": True,
        "previous_proof_count": 2,
        "proof_timestamps": ["2026-01-12T00:00:00+00:00"],
        "signature": EVENT_SIG,
        "onchain_amount": "1000.00",
        "onchain_destinations": ["FournisseurEvent111"],
        "onchain_status": "finalized",
        "signature_other_dossiers": [],
        "payment_exists": True,
    },
    "demo-ferme": {
        "dossier_id": "demo-ferme",
        "title": "Achat d'une récolte auprès d'un fermier",
        "stage": "Tranche 1 payée au fournisseur",
        "summary": "Le paiement est prévu directement vers le fournisseur de la récolte.",
        "expected_amount": "300.00",
        "asset": "USDC",
        "display_amount_fcfa": "180000 FCFA affichés, paiement en USDC",
        "supplier_payment_address": "FournisseurFerme111",
        "order_date": "2026-02-01T00:00:00+00:00",
        "confidence_score": 88,
        "tranche_requested_or_paid": True,
        "previous_proof_count": 1,
        "proof_timestamps": ["2026-02-03T00:00:00+00:00"],
        "signature": FERME_SIG,
        "onchain_amount": "300.00",
        "onchain_destinations": ["FournisseurFerme111"],
        "onchain_status": "confirmed",
        "signature_other_dossiers": [],
        "payment_exists": True,
    },
    "demo-campus": {
        "dossier_id": "demo-campus",
        "title": "Sponsoring d'une école",
        "stage": "Vérification en cours",
        "summary": "Dossier fictif qui contient volontairement plusieurs écarts, pour la démonstration.",
        "expected_amount": "800.00",
        "asset": "USDC",
        "display_amount_fcfa": "480000 FCFA affichés, paiement en USDC",
        "supplier_payment_address": "FournisseurCampus111",
        "order_date": "2026-03-01T00:00:00+00:00",
        "confidence_score": 42,
        "tranche_requested_or_paid": True,
        "previous_proof_count": 0,
        "proof_timestamps": ["2026-02-01T00:00:00+00:00"],
        "signature": CAMPUS_SIG,
        "onchain_amount": "2500.00",
        "onchain_destinations": ["AutreDestinataire222"],
        "onchain_status": "finalized",
        "signature_other_dossiers": ["demo-event"],
        "payment_exists": True,
    },
}

BY_SIGNATURE = {item["signature"]: item for item in DOSSIERS.values()}
