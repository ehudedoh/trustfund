"""Rôles canoniques. Le texte d'un message ne change jamais le rôle."""

from pydantic import ValidationError


ROLES = ("beneficiaire", "financeur", "fournisseur", "administrateur")

_ALIASES = {
    "beneficiaire": "beneficiaire",
    "porteur": "beneficiaire",
    "porteur/beneficiaire": "beneficiaire",
    "financeur": "financeur",
    "investisseur": "financeur",
    "donateur": "financeur",
    "fournisseur": "fournisseur",
    "administrateur": "administrateur",
    "verificateur": "administrateur",
    "administrateur/verificateur": "administrateur",
}

PRIVILEGED = {"financeur", "administrateur"}


def canonical_role(value: str) -> str:
    """Accepte les libellés du contrat et rejette le reste."""
    from app.core.text import fold

    key = fold(value).strip().replace(" ", "")
    resolved = _ALIASES.get(key)
    if resolved is None:
        raise ValueError("Rôle inconnu.")
    return resolved


def ensure_role(value: str) -> str:
    try:
        return canonical_role(value)
    except (ValueError, ValidationError) as exc:
        raise ValueError("Rôle inconnu.") from exc
