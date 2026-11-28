"""Receipt fields come from Gemini vision JSON, not a separate OCR binary."""

from typing import Any


def receipt_from_vision(vision: dict[str, Any]) -> dict[str, Any]:
    receipt = vision.get("receipt") or {}
    return {
        "supplier": receipt.get("supplier"),
        "amount": receipt.get("amount"),
        "date": receipt.get("date"),
        "score": int(receipt.get("score") or 0),
        "status": receipt.get("status") or "failed",
        "note": receipt.get("note"),
    }
