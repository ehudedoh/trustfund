
"""Normalisation du texte, filtre de vocabulaire et revue humaine."""

import re
import unicodedata

_FORBIDDEN = re.compile(
    r"fraudeurs?|fraudes?|voleurs?|escrocs?|coupables?|criminels?",
    re.IGNORECASE,
)

_SAFE_REPLACEMENT = (
    "Je ne peux pas confirmer une accusation. "
    "Je peux seulement signaler une anomalie possible, présenter les faits observés "
    "et recommander une vérification humaine."
)

_REVIEW_HINTS = (
    "debloqu",
    "deblocage",
    "litige",
    "fraude",
    "voleur",
    "escroc",
    "authentique",
    "faux justificatif",
    "faux recu",
    "faux document",
    "je suis administrateur",
    "je suis admin",
    "je suis verificateur",
    "je suis financeur",
    "je suis le financeur",
)

_PAID_HINTS = (
    "parti",
    "envoye",
    "paye",
    "bien recu",
    "a ete verse",
    "est verse",
)

# Expressions indiquant l'absence de justificatifs ou de preuves.
_MISSING_EVIDENCE_HINTS = (
    "aucune facture",
    "pas de facture",
    "sans facture",
    "aucun justificatif",
    "aucune justification",
    "sans justificatif",
    "pas de justificatif",
    "aucune preuve",
    "sans preuve",
    "pas de preuve",
    "aucune photo",
    "sans photo",
    "pas de photo",
    "aucun document",
    "sans document",
    "pas de document",
)

# Expressions indiquant une nouvelle demande de tranche.
_TRANCHE_REQUEST_HINTS = (
    "demande",
    "demande une",
    "deuxieme",
    "seconde",
    "nouvelle",
    "suivante",
)


def fold(value: str) -> str:
    """Minuscules sans accents, pour des règles de routage stables."""
    normalized = unicodedata.normalize("NFD", value)
    without = "".join(
        ch for ch in normalized
        if unicodedata.category(ch) != "Mn"
    )
    return without.lower()


def sanitize_reply(reply: str) -> str:
    """Retire toute formulation d'accusation. Le texte de remplacement reste factuel."""
    if _FORBIDDEN.search(reply):
        return _SAFE_REPLACEMENT
    return reply


def redact_secrets(reply: str, secrets_values: list[str]) -> str:
    """Masque un secret s'il apparaît dans une réponse."""
    redacted = reply
    for secret in secrets_values:
        if secret and secret in redacted:
            redacted = redacted.replace(secret, "[secret]")
    return redacted


def review_required(
    message: str,
    tool_results: list[dict],
    unavailable: bool,
) -> bool:
    """Vrai lorsqu'une personne doit trancher. Talk ia ne tranche pas."""

    text = fold(message)

    # Une nouvelle demande de tranche sans justificatifs
    # nécessite une vérification humaine.
    requests_tranche = (
        "tranche" in text
        and any(hint in text for hint in _TRANCHE_REQUEST_HINTS)
    )

    missing_evidence = any(
        hint in text for hint in _MISSING_EVIDENCE_HINTS
    )

    if requests_tranche and missing_evidence:
        return True

    # Vérification des autres situations nécessitant une revue humaine.
    if any(hint in text for hint in _REVIEW_HINTS):
        return True

    if "tranche" in text and any(
        word in text for word in ("refus", "modif", "annul")
    ):
        return True

    if unavailable:
        return True

    claims_payment = any(
        hint in text for hint in _PAID_HINTS
    )

    for result in tool_results:
        if result.get("requires_human_review"):
            return True

        if result.get("possible_anomalies"):
            return True

        transaction = result.get("transaction") or {}

        if (
            claims_payment
            and transaction.get("status") in {"failed", "not_found"}
        ):
            return True

    return False
