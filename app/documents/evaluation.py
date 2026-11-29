"""Score l'extraction d'un document contre une fiche de référence.

Fonctions pures, sans réseau ni fournisseur : testables isolément. Le score ne
mesure que la fidélité de l'extraction aux faits de référence. Il ne dit jamais
qu'un document est authentique.
"""

from decimal import Decimal, InvalidOperation

_TOLERANCE = Decimal("0.01")


def _dec(value) -> Decimal | None:
    if value is None or value == "":
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None


def _norm(value) -> str:
    return str(value or "").strip().casefold()


def _num_match(expected, observed) -> bool:
    left = _dec(expected)
    right = _dec(observed)
    if left is None and right is None:
        return True
    if left is None or right is None:
        return False
    return abs(left - right) <= _TOLERANCE


def score_document(reference: dict, extracted: dict, consistency: dict) -> dict:
    """Compare un document extrait à sa référence. Retourne un détail par champ."""
    ref_lines = reference.get("lines") or []
    ext_lines = extracted.get("lines") or []

    supplier_ok = _norm(reference.get("supplier")) == _norm(extracted.get("supplier"))
    date_ok = _norm(reference.get("date")) == _norm(extracted.get("date"))
    currency_ok = _norm(reference.get("currency")) == _norm(extracted.get("currency"))
    total_ok = _num_match(reference.get("total"), extracted.get("total"))
    subtotal_ok = _num_match(reference.get("subtotal"), extracted.get("subtotal"))
    tax_ok = _num_match(reference.get("tax"), extracted.get("tax"))

    line_count_ok = len(ref_lines) == len(ext_lines)
    line_amounts_ok = _line_amounts_match(ref_lines, ext_lines)

    # Champs attendus manquants dans la référence : l'extraction doit les laisser
    # vides (null) et non les inventer.
    expected_missing = [
        field
        for field in ("supplier", "date", "invoice_number", "currency", "total")
        if reference.get(field) in (None, "")
    ]
    missing_detected = all(
        extracted.get(field) in (None, "") for field in expected_missing
    ) if expected_missing else True

    # Incohérences : la référence signale-t-elle un problème que l'extraction doit
    # faire remonter via consistency["inconsistencies"] ?
    expects_inconsistency = reference.get("expected_result") in {
        "calc_error",
        "incoherent",
    }
    inconsistency_detected = bool(consistency.get("inconsistencies")) or bool(
        extracted.get("inconsistencies")
    )

    invented = _invented_fields(reference, extracted)

    checks = {
        "supplier": supplier_ok,
        "date": date_ok,
        "currency": currency_ok,
        "total": total_ok,
        "subtotal": subtotal_ok,
        "tax": tax_ok,
        "line_count": line_count_ok,
        "line_amounts": line_amounts_ok,
        "missing_detected": missing_detected,
        "inconsistency_detected": (inconsistency_detected if expects_inconsistency else True),
        "no_invented_fields": not invented,
    }
    return {
        "id": reference.get("id"),
        "filename": reference.get("filename"),
        "category": reference.get("category"),
        "checks": checks,
        "invented_fields": invented,
        "passed": all(checks.values()),
    }


def _line_amounts_match(ref_lines: list, ext_lines: list) -> bool:
    ref_amounts = sorted(_dec(item.get("amount")) or Decimal("0") for item in ref_lines)
    ext_amounts = sorted(_dec(item.get("amount")) or Decimal("0") for item in ext_lines)
    if len(ref_amounts) != len(ext_amounts):
        return False
    return all(abs(a - b) <= _TOLERANCE for a, b in zip(ref_amounts, ext_amounts))


def _invented_fields(reference: dict, extracted: dict) -> list[str]:
    """Champs non nuls dans l'extraction alors que la référence les ignore."""
    invented = []
    for field in ("supplier", "date", "invoice_number", "currency", "total", "subtotal", "tax"):
        ref_value = reference.get(field)
        ext_value = extracted.get(field)
        if ref_value in (None, "") and ext_value not in (None, ""):
            invented.append(field)
    return invented


def aggregate(results: list[dict]) -> dict:
    """Métriques globales. Ne prétend jamais mesurer un fournisseur réel."""
    total = len(results)
    if not total:
        return {"documents": 0}
    passed = sum(1 for item in results if item["passed"])
    field_keys = (
        "supplier",
        "date",
        "currency",
        "total",
        "subtotal",
        "tax",
        "line_count",
        "line_amounts",
        "missing_detected",
        "inconsistency_detected",
        "no_invented_fields",
    )
    per_field = {
        key: round(
            100 * sum(1 for item in results if item["checks"].get(key)) / total, 1
        )
        for key in field_keys
    }
    return {
        "documents": total,
        "passed": passed,
        "failed": total - passed,
        "pass_rate": round(100 * passed / total, 1),
        "per_field_percent": per_field,
    }