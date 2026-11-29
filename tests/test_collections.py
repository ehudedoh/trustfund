"""Séparation des collections et refus des textes illisibles. Aucun appel Gemini."""

import hashlib
from pathlib import Path

from pypdf import PdfWriter

from app.rag.legal import route_query
from app.rag.readability import readable
from app.rag.service import KnowledgeBase, reusable_vectors

_CATALOG = {
    "Guide_complet_TrustFund_pour_Lia.pdf",
    "Cahier_des_charges_tracabilite_fonds.pdf",
    "TrustFund_Cas_d_usage.docx",
}


def test_french_quality_accepts_a_statute_sentence_and_rejects_garbage():
    french = (
        "Article 1er. Le present decret fixe les regles applicables aux services "
        "et a toute transaction faite pour le compte d'un client."
    )
    garbage = "A > B > G H : F : 9: G DC ^ MbMUX & @UNQ^`p & DM`^UQ A>B > G H"
    assert readable(french, "fr")
    assert not readable(garbage, "fr")


def test_garbage_legal_text_is_absent_from_search(tmp_path):
    legal = tmp_path / "knowledge_sources" / "legal"
    legal.mkdir(parents=True)
    (legal / "illisible.txt").write_text("A > B > G H : F : 9: ^ MbMUX & @UNQ^`p\n" * 8, encoding="utf-8")
    (legal / "lisible.txt").write_text(
        "Article 4\n"
        "Le present texte fictif fixe les regles applicables aux services de demonstration.\n",
        encoding="utf-8",
    )
    base = KnowledgeBase.build(tmp_path)
    names = {item.filename for item in base.passages}
    assert "lisible.txt" in names
    assert "illisible.txt" not in names
    assert any(item.filename == "illisible.txt" and item.reason == "illisible" for item in base.skipped)
    hits = base.search("MbMUX", collection="legal")
    assert hits == []


def test_scanned_pdf_is_not_a_legal_source_without_ocr(tmp_path):
    legal = tmp_path / "knowledge_sources" / "legal"
    legal.mkdir(parents=True)
    target = legal / "scan_fictif.pdf"
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    with target.open("wb") as handle:
        writer.write(handle)
    target.write_bytes(target.read_bytes() + b"\n% /Subtype /Image\n")
    base = KnowledgeBase.build(tmp_path)
    assert all(item.filename != "scan_fictif.pdf" for item in base.passages)
    assert any(item.filename == "scan_fictif.pdf" and item.reason == "ocr_indisponible" for item in base.skipped)


def test_solana_subfolder_stays_out_of_business_and_legal(tmp_path):
    business = tmp_path / "knowledge_sources"
    solana = business / "solana_technical" / "blockchain"
    solana.mkdir(parents=True)
    (solana / "comptes.md").write_text(
        "A Solana account is a file in the database. The account stores lamports and data for the program.\n" * 4,
        encoding="utf-8",
    )
    (business / "note_metier.txt").write_text(
        "TrustFund conserve le justificatif du beneficiaire dans le dossier du projet.\n",
        encoding="utf-8",
    )
    base = KnowledgeBase.build(tmp_path)
    technical = next(item for item in base.passages if item.filename == "comptes.md")
    assert technical.collection == "solana"
    assert all(item.collection != "solana" or item.filename == "comptes.md" for item in base.passages)
    business_hits = base.search("justificatif beneficiaire", collection="business")
    assert business_hits
    assert all(item.collection == "business" for item, _score in business_hits)
    route = route_query("Qu'est-ce qu'un compte Solana ?")
    assert route.solana
    assert not route.legal
    assert not route.business


def test_trustfund_vectors_remain_reusable_and_untouched():
    root = Path(__file__).resolve().parents[1]
    target = root / "data" / "knowledge_vectors.json"
    before = hashlib.sha256(target.read_bytes()).hexdigest()
    base = KnowledgeBase.build(root, target)
    kept = reusable_vectors(target, base.passages)
    business_ids = [item.id for item in base.passages if item.filename in _CATALOG]
    assert len(business_ids) == 158
    assert all(item_id in kept for item_id in business_ids)
    assert hashlib.sha256(target.read_bytes()).hexdigest() == before
    assert all(item.collection == "business" for item in base.passages if item.filename in _CATALOG)
    assert not any(item.collection == "business" and item.filename.endswith(".md") for item in base.passages)
