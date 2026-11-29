"""Validation des documents et contrôle de cohérence déterministe.

Aucune décision financière ici : on extrait des faits, on signale des écarts
possibles, on recommande une vérification humaine. Le vocabulaire reste
« anomalie possible » / « vérification humaine », jamais une accusation.
"""

from decimal import Decimal, InvalidOperation

from app.documents.fetcher import DocumentFetchError, FetchedDocument

# Types acceptés pour l'agent documentaire (documents + justificatifs scannés).
ALLOWED_MIME = {
    "application/pdf",
    "text/plain",
    "text/csv",
    "image/jpeg",
    "image/png",
    "image/webp",
}
_PDF_MAGIC = b"%PDF-"
_JPEG_MAGIC = b"\xff\xd8\xff"
_PNG_MAGIC = b"\x89PNG\r\n\x1a\n"

# Champs attendus d'un justificatif financier.
REQUIRED_FIELDS = ("supplier", "date", "total")


def validate_document(document: FetchedDocument, max_bytes: int) -> None:
    """Refuse proprement un document malformé, trop volumineux ou non accepté."""
    if not document.data:
        raise DocumentFetchError("unreadable")
    if len(document.data) > max_bytes:
        raise DocumentFetchError("too_large")
    mime = (document.mime_type or "").split(";")[0].strip().lower()
    if mime not in ALLOWED_MIME:
        raise DocumentFetchError("invalid_format")
    if mime == "application/pdf" and not document.data.startswith(_PDF_MAGIC):
        raise DocumentFetchError("unreadable")
    if mime == "image/jpeg" and not document.data.startswith(_JPEG_MAGIC):
        raise DocumentFetchError("unreadable")
    if mime == "image/png" and not document.data.startswith(_PNG_MAGIC):
        raise DocumentFetchError("unreadable")
    if mime == "image/webp" and not (
        len(document.data) >= 12 and document.data[:4] == b"RIFF" and document.data[8:12] == b"WEBP"
    ):
        raise DocumentFetchError("unreadable")
    if mime.startswith("text/") and not _decodable(document.data):
        raise DocumentFetchError("unreadable")


def _decodable(data: bytes) -> bool:
    try:
        data.decode("utf-8")
    except UnicodeDecodeError:
        return False
    return True


def _to_decimal(value) -> Decimal | None:
    if value is None or value == "":
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None


def check_consistency(extracted: dict) -> dict:
    """Compare les faits extraits. Ne devine aucune donnée manquante.

    Retourne un rapport : `identified`, `missing`, `uncertain`, `inconsistencies`.
    """
    identified: list[str] = []
    missing: list[str] = []
    uncertain: list[str] = list(extracted.get("uncertain") or [])
    deduced: list[str] = list(extracted.get("deduced") or [])
    inconsistencies: list[str] = list(extracted.get("inconsistencies") or [])

    for field in REQUIRED_FIELDS:
        if _present(extracted.get(field)):
            identified.append(field)
        else:
            missing.append(field)

    lines = extracted.get("lines") or []
    line_total = _sum_lines(lines)
    subtotal = _to_decimal(extracted.get("subtotal"))
    tax = _to_decimal(extracted.get("tax"))
    total = _to_decimal(extracted.get("total"))

    if line_total is not None and subtotal is not None and abs(line_total - subtotal) > Decimal("0.01"):
        inconsistencies.append(
            "anomalie possible : la somme des lignes "
            f"({line_total}) diffère du sous-total indiqué ({subtotal}). "
            "Vérification humaine recommandée."
        )
    if subtotal is not None and tax is not None and total is not None:
        computed = subtotal + tax
        if abs(computed - total) > Decimal("0.01"):
            inconsistencies.append(
                "anomalie possible : sous-total plus taxe "
                f"({computed}) diffère du total indiqué ({total}). "
                "Vérification humaine recommandée."
            )
    if line_total is not None and total is not None and subtotal is None and tax is None:
        if abs(line_total - total) > Decimal("0.01"):
            inconsistencies.append(
                "anomalie possible : la somme des lignes "
                f"({line_total}) diffère du total indiqué ({total}). "
                "Vérification humaine recommandée."
            )

    if not _present(extracted.get("currency")):
        missing.append("currency")

    return {
        "identified": identified,
        "missing": sorted(set(missing)),
        "uncertain": uncertain,
        "deduced": deduced,
        "inconsistencies": inconsistencies,
    }


def _present(value) -> bool:
    return value is not None and str(value).strip() != ""


def _sum_lines(lines: list) -> Decimal | None:
    if not lines:
        return None
    total = Decimal("0")
    seen = False
    for line in lines:
        amount = _to_decimal(line.get("amount"))
        if amount is None:
            quantity = _to_decimal(line.get("quantity"))
            unit_price = _to_decimal(line.get("unit_price"))
            if quantity is not None and unit_price is not None:
                amount = quantity * unit_price
        if amount is None:
            return None
        total += amount
        seen = True
    return total if seen else None


def document_fingerprint(extracted: dict) -> str:
    """Empreinte simple pour repérer un doublon possible, sans donnée personnelle."""
    import hashlib

    parts = [
        str(extracted.get("supplier") or ""),
        str(extracted.get("date") or ""),
        str(extracted.get("invoice_number") or ""),
        str(extracted.get("total") or ""),
    ]
    return hashlib.sha256("|".join(parts).encode("utf-8")).hexdigest()