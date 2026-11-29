"""Génère un jeu de données documentaire fictif pour tester l'agent documentaire.

Aucune bibliothèque externe : les PDF sont écrits à la main (objet minimal avec
table xref). Les documents sont fictifs, sans donnée personnelle réelle. Le jeu
est stocké sous `tests/data/documents/` (séparé des données de production `data/`).

Chaque document est accompagné d'une fiche de référence dans `reference.json`
contenant les valeurs exactes attendues et le résultat attendu de l'analyse.

Usage :
    python scripts/generate_document_dataset.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "tests" / "data" / "documents"
REFERENCE_PATH = OUT_DIR / "reference.json"


def _escape(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _content_stream(lines: list[str]) -> bytes:
    parts = ["BT", "/F1 12 Tf", "50 800 Td"]
    for index, line in enumerate(lines):
        if index:
            parts.append("0 -16 Td")
        parts.append(f"({_escape(line)}) Tj")
    parts.append("ET")
    return "\n".join(parts).encode("latin-1", errors="replace")


def build_pdf(lines: list[str]) -> bytes:
    """Construit un PDF d'une page valide, lisible par un lecteur standard."""
    stream = _content_stream(lines)
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        b"/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(len(out))
        out += f"{number} 0 obj\n".encode() + body + b"\nendobj\n"
    xref_at = len(out)
    out += f"xref\n0 {len(objects) + 1}\n".encode()
    out += b"0000000000 65535 f \n"
    for offset in offsets:
        out += f"{offset:010d} 00000 n \n".encode()
    out += (
        f"trailer << /Size {len(objects) + 1} /Root 1 0 R >>\n"
        f"startxref\n{xref_at}\n%%EOF\n"
    ).encode()
    return bytes(out)


def _line(label: str, value) -> str:
    return f"{label} : {value}"


def _invoice_lines(doc: dict) -> list[str]:
    lines = [
        doc["header"],
        _line("Fournisseur", doc["supplier"]),
        _line("Date", doc["date"]),
        _line("Numero", doc["invoice_number"]),
        _line("Devise", doc["currency"]),
        "Lignes :",
    ]
    for item in doc["lines"]:
        lines.append(
            f"- {item['description']} | qte {item['quantity']} | "
            f"pu {item['unit_price']} | montant {item['amount']}"
        )
    lines.append(_line("Sous-total", doc["subtotal"]))
    lines.append(_line("Taxe", doc["tax"]))
    lines.append(_line("Total", doc["total"]))
    return lines


def _doc(doc_id, filename, category, mime, header, supplier, date, number, currency,
         lines, subtotal, tax, total, anomalies, expected, raw: bytes | None = None):
    return {
        "id": doc_id,
        "filename": filename,
        "category": category,
        "mime": mime,
        "header": header,
        "supplier": supplier,
        "date": date,
        "invoice_number": number,
        "currency": currency,
        "lines": lines,
        "subtotal": subtotal,
        "tax": tax,
        "total": total,
        "anomalies": anomalies,
        "expected_result": expected,
        "raw": raw,
    }


def _l(desc, qty, pu, amount):
    return {"description": desc, "quantity": qty, "unit_price": pu, "amount": amount}


def build_dataset() -> list[dict]:
    docs: list[dict] = []

    # --- Factures complètes et correctes (6) ---
    docs.append(_doc(
        "F001", "facture_transport.pdf", "facture_complete", "application/pdf",
        "FACTURE - TRANSPORT", "Transports Communautaires", "2026-01-12", "TR-2026-001", "FCFA",
        [_l("Transport de marchandises", 1, 150000, 150000)],
        150000, 0, 150000, [], "ok"))
    docs.append(_doc(
        "F002", "facture_materiaux.pdf", "facture_complete", "application/pdf",
        "FACTURE - MATERIAUX", "Quincaillerie du Littoral", "2026-01-20", "QM-4471", "FCFA",
        [_l("Ciment sac 50kg", 40, 4500, 180000), _l("Fer a beton 8mm", 20, 3000, 60000)],
        240000, 0, 240000, [], "ok"))
    docs.append(_doc(
        "F003", "facture_equipement.pdf", "facture_complete", "application/pdf",
        "FACTURE - EQUIPEMENT", "Equipements Solaires SA", "2026-02-02", "ES-9002", "FCFA",
        [_l("Kit solaire 1kW", 2, 350000, 700000)],
        700000, 0, 700000, [], "ok"))
    docs.append(_doc(
        "F004", "facture_fournitures.pdf", "facture_complete", "application/pdf",
        "FACTURE - FOURNITURES", "Papeterie Centrale", "2026-02-11", "PC-1200", "FCFA",
        [_l("Ramette papier A4", 10, 5000, 50000), _l("Cartouche encre", 4, 12000, 48000)],
        98000, 0, 98000, [], "ok"))
    docs.append(_doc(
        "F005", "facture_prestation.pdf", "facture_complete", "application/pdf",
        "FACTURE - PRESTATION", "Bureau d'Etudes BTP", "2026-02-18", "BE-3301", "FCFA",
        [_l("Etude de structure", 1, 400000, 400000)],
        400000, 0, 400000, [], "ok"))
    docs.append(_doc(
        "F006", "facture_taxes.pdf", "facture_complete", "application/pdf",
        "FACTURE AVEC TAXE", "Materiaux du Golfe", "2026-03-01", "MG-7788", "FCFA",
        [_l("Peinture industrielle", 15, 8000, 120000)],
        120000, 24000, 144000, [], "ok"))

    # --- Reçus de paiement (3) ---
    docs.append(_doc(
        "R001", "recu_paiement_1.pdf", "recu_paiement", "application/pdf",
        "RECU DE PAIEMENT", "Transports Communautaires", "2026-01-15", "REC-556", "FCFA",
        [_l("Acompte transport", 1, 75000, 75000)],
        75000, 0, 75000, [], "ok"))
    docs.append(_doc(
        "R002", "recu_paiement_2.pdf", "recu_paiement", "application/pdf",
        "RECU DE PAIEMENT", "Quincaillerie du Littoral", "2026-01-25", "REC-781", "FCFA",
        [_l("Prestation materiaux", 1, 120000, 120000)],
        120000, 0, 120000, [], "ok"))
    docs.append(_doc(
        "R003", "recu_paiement_3.pdf", "recu_paiement", "application/pdf",
        "RECU DE PAIEMENT", "Equipements Solaires SA", "2026-02-05", "REC-990", "FCFA",
        [_l("Acompte equipement", 1, 200000, 200000)],
        200000, 0, 200000, [], "ok"))

    # --- Informations manquantes (3) ---
    docs.append(_doc(
        "M001", "facture_sans_date.pdf", "info_manquante", "application/pdf",
        "FACTURE", "Fournisseur Anonyme", None, "X-1", "FCFA",
        [_l("Article divers", 1, 50000, 50000)],
        50000, 0, 50000, ["date absente"], "missing_date"))
    docs.append(_doc(
        "M002", "facture_sans_total.pdf", "info_manquante", "application/pdf",
        "FACTURE", "Fournisseur Partiel", "2026-03-03", "Y-2", "FCFA",
        [_l("Article X", 2, 10000, 20000)],
        20000, 0, None, ["total absent"], "missing_total"))
    docs.append(_doc(
        "M003", "recu_sans_devise.pdf", "info_manquante", "application/pdf",
        "RECU", "Comptoir Local", "2026-03-04", None, None,
        [_l("Prestation", 1, 30000, 30000)],
        30000, 0, 30000, ["devise absente", "numero absent"], "missing_currency"))

    # --- Erreurs de calcul (3) ---
    docs.append(_doc(
        "E001", "facture_erreur_soustotal.pdf", "erreur_calcul", "application/pdf",
        "FACTURE", "Materiaux du Golfe", "2026-03-10", "MG-1", "FCFA",
        [_l("Sacs de ciment", 10, 5000, 50000)],
        60000, 0, 60000, ["sous-total != somme des lignes (50000 vs 60000)"], "calc_error"))
    docs.append(_doc(
        "E002", "facture_erreur_total.pdf", "erreur_calcul", "application/pdf",
        "FACTURE", "Papeterie Centrale", "2026-03-11", "PC-2", "FCFA",
        [_l("Ramettes", 5, 5000, 25000)],
        25000, 0, 30000, ["total != sous-total (25000 vs 30000)"], "calc_error"))
    docs.append(_doc(
        "E003", "facture_erreur_taxe.pdf", "erreur_calcul", "application/pdf",
        "FACTURE", "Bureau d'Etudes BTP", "2026-03-12", "BE-3", "FCFA",
        [_l("Etude", 1, 100000, 100000)],
        100000, 10000, 120000, ["total != sous-total + taxe (110000 vs 120000)"], "calc_error"))

    # --- Montants incohérents (3) ---
    docs.append(_doc(
        "I001", "facture_montant_incoherent_1.pdf", "montant_incoherent", "application/pdf",
        "FACTURE", "Fournisseur X", "2026-03-15", "XI-1", "FCFA",
        [_l("Ligne A", 1, 10000, 10000), _l("Ligne B", 1, 20000, 999000)],
        30000, 0, 1009000, ["montant de ligne incohérent (20000 vs 999000)"], "incoherent"))
    docs.append(_doc(
        "I002", "facture_montant_incoherent_2.pdf", "montant_incoherent", "application/pdf",
        "FACTURE", "Fournisseur Y", "2026-03-16", "XY-2", "FCFA",
        [_l("Produit", 3, 5000, 15000)],
        999999, 0, 999999, ["sous-total incohérent (999999 vs 15000)"], "incoherent"))
    docs.append(_doc(
        "I003", "facture_montant_incoherent_3.pdf", "montant_incoherent", "application/pdf",
        "FACTURE", "Fournisseur Z", "2026-03-17", "XZ-3", "FCFA",
        [_l("Service", 1, 40000, 40000)],
        40000, 0, 55000, ["total incohérent (40000 vs 55000)"], "incoherent"))

    # --- Documents difficiles à lire / invalides (3) ---
    docs.append(_doc(
        "X001", "document_invalide.pdf", "illisible_invalide", "application/pdf",
        "", None, None, None, None, [], None, None, None,
        ["PDF invalide"], "rejected", raw=b"NOT A PDF"))
    docs.append(_doc(
        "X002", "document_vide.pdf", "illisible_invalide", "application/pdf",
        "", None, None, None, None, [], None, None, None,
        ["PDF vide"], "rejected", raw=b""))
    docs.append(_doc(
        "X003", "document_texte_illisible.txt", "illisible_invalide", "text/plain",
        "", None, None, None, None, [], None, None, None,
        ["texte non UTF-8"], "rejected", raw=b"\xff\xfe\x00\x01\x02\x03 non lisible"))

    return docs


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    docs = build_dataset()
    reference = []
    for doc in docs:
        if doc["raw"] is not None:
            data = doc["raw"]
        else:
            data = build_pdf(_invoice_lines(doc))
        (OUT_DIR / doc["filename"]).write_bytes(data)
        reference.append(
            {
                "id": doc["id"],
                "filename": doc["filename"],
                "category": doc["category"],
                "mime": doc["mime"],
                "supplier": doc["supplier"],
                "date": doc["date"],
                "invoice_number": doc["invoice_number"],
                "currency": doc["currency"],
                "lines": doc["lines"],
                "subtotal": doc["subtotal"],
                "tax": doc["tax"],
                "total": doc["total"],
                "anomalies": doc["anomalies"],
                "expected_result": doc["expected_result"],
            }
        )
    REFERENCE_PATH.write_text(json.dumps(reference, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(docs)} documents écrits dans {OUT_DIR}")
    print(f"Fiche de référence : {REFERENCE_PATH}")


if __name__ == "__main__":
    main()