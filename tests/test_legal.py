"""Collection juridique fictive. Aucun de ces textes n'est une source de droit."""

import asyncio
import json

from app.rag.legal import route_query
from app.rag.service import KnowledgeBase, get_knowledge, reusable_vectors

_INDIRECT_LEGAL = (
    "TrustFund peut-il conserver les pièces d'identité des bénéficiaires ?",
    "Quelles règles encadrent les transferts d'argent ?",
    "Quels risques réglementaires devons-nous anticiper ?",
    "Quelles obligations avons-nous concernant les données personnelles ?",
    "Peut-on garder les cartes d'identité ?",
)


def _corpus(root):
    business = root / "knowledge_sources"
    legal = business / "legal"
    legal.mkdir(parents=True)
    (business / "note_metier.txt").write_text(
        "1. Justificatifs\n"
        "TrustFund conserve le justificatif du beneficiaire dans le dossier du projet.\n",
        encoding="utf-8",
    )
    (legal / "texte_fictif_uemoa.txt").write_text(
        "---\n"
        "title: Texte fictif de demonstration UEMOA\n"
        "instrument: reglement\n"
        "instrument_number: FICTIF-1\n"
        "jurisdiction: UEMOA\n"
        "authority: autorite fictive\n"
        "source: jeu de test\n"
        "---\n"
        "Article 3\n"
        "Disposition fictive : TrustFund doit conserver les justificatifs des beneficiaires. "
        "L'archive de demonstration reste le support du test.\n",
        encoding="utf-8",
    )
    (legal / "texte_fictif_uemoa.meta.json").write_text(
        json.dumps(
            {
                "chapter": "chapitre fictif",
                "amending_reference": "FICTIF-0",
                "country": "espace fictif",
            }
        ),
        encoding="utf-8",
    )
    (legal / "texte_fictif_togo.txt").write_text(
        "Article 3\n"
        "Autre disposition fictive, reservee au territoire de demonstration togolais.\n",
        encoding="utf-8",
    )
    (legal / "texte_fictif_togo.meta.json").write_text(
        json.dumps(
            {
                "title": "Texte fictif de demonstration Togo",
                "instrument": "loi",
                "instrument_number": "FICTIF-2",
                "jurisdiction": "Togo",
                "status": "fictif",
                "effective_on": "2099-01-01",
                "source": "jeu de test",
            }
        ),
        encoding="utf-8",
    )
    (legal / "conflit_fictif.txt").write_text(
        "Article 3\n"
        "Disposition fictive contraire : l'archive de demonstration est interdite dans ce second texte.\n",
        encoding="utf-8",
    )
    (legal / "conflit_fictif.meta.json").write_text(
        json.dumps(
            {
                "title": "Variante fictive contradictoire",
                "instrument": "reglement",
                "instrument_number": "FICTIF-1",
                "jurisdiction": "UEMOA",
                "status": "fictif-abroge",
                "effective_on": "2099-02-01",
                "source": "jeu de test",
            }
        ),
        encoding="utf-8",
    )
    (legal / "page_fictive.html").write_text(
        "<html><body><h1>Article 8</h1><p>Regle fictive html sur un classeur de demonstration.</p></body></html>",
        encoding="utf-8",
    )
    return KnowledgeBase.build(root)


def test_unreadable_legal_files_are_not_searchable_sources():
    base = get_knowledge()
    names = {item.filename for item in base.passages}
    assert "Guide_complet_TrustFund_pour_Lia.pdf" in names
    assert "loi_1.pdf" not in names
    assert "Loi_2019-014_relative_a_la_protection_des_donnees_a_caractere_personnel.pdf" not in names
    skipped = {item.filename for item in base.skipped if item.collection == "legal"}
    assert "loi_1.pdf" in skipped
    assert "Loi_2019-014_relative_a_la_protection_des_donnees_a_caractere_personnel.pdf" in skipped
    assert all("MbMUX" not in item.text for item in base.passages)


def test_fictional_document_keeps_only_known_metadata(tmp_path):
    base = _corpus(tmp_path)
    uemoa = next(item for item in base.passages if item.filename == "texte_fictif_uemoa.txt")
    assert uemoa.collection == "legal"
    assert uemoa.meta["jurisdiction"] == "UEMOA"
    assert uemoa.meta["instrument"] == "reglement"
    assert uemoa.meta["instrument_number"] == "FICTIF-1"
    assert uemoa.meta["article"] == "3"
    assert uemoa.meta["chapter"] == "chapitre fictif"
    assert uemoa.meta["authority"] == "autorite fictive"
    assert uemoa.meta["amending_reference"] == "FICTIF-0"
    assert "status" not in uemoa.meta
    assert "effective_on" not in uemoa.meta
    assert "adopted_on" not in uemoa.meta


def test_search_stays_inside_the_asked_jurisdiction_and_cites_the_article(tmp_path):
    base = _corpus(tmp_path)
    grounding = asyncio.run(base.ground("Que dit l'article 3 du reglement fictif UEMOA sur l'archive ?"))
    legal = [item for item in grounding.passages if item.collection == "legal"]
    assert legal
    assert {item.meta.get("jurisdiction") for item in legal} == {"UEMOA"}
    assert any(item.meta.get("article") == "3" for item in legal)
    cited = next(item for item in grounding.sources() if item["filename"] == "texte_fictif_uemoa.txt")
    assert cited["instrument_number"] == "FICTIF-1"
    assert cited["chapter"] == "chapitre fictif"
    assert cited["authority"] == "autorite fictive"
    assert cited["amending_reference"] == "FICTIF-0"
    assert cited["source"] == "jeu de test"
    assert cited["status"] == ""
    assert cited["effective_on"] == ""
    assert "autorite fictive" in grounding.prompt_block
    assert "METIER" in grounding.prompt_block or "collection juridique" in grounding.prompt_block
    assert "legal:non_verifie" in grounding.notice_codes()


def test_business_and_legal_are_separated_in_a_combined_question(tmp_path):
    base = _corpus(tmp_path)
    grounding = asyncio.run(
        base.ground("Quelles precautions TrustFund doit-il prendre pour conserver les justificatifs des beneficiaires ?")
    )
    collections = {item.collection for item in grounding.passages}
    assert "business" in collections
    assert "legal" in collections
    assert "METIER" in grounding.prompt_block
    assert "collection juridique" in grounding.prompt_block


def test_missing_article_is_not_replaced_by_another(tmp_path):
    base = _corpus(tmp_path)
    grounding = asyncio.run(base.ground("Cite l'article 99 de la loi fictive du Togo"))
    assert "legal:article_absent" in grounding.notice_codes()
    assert all(item.meta.get("article") != "99" for item in grounding.passages)
    assert "Ne l'invente pas" in grounding.prompt_block


def test_other_jurisdiction_is_not_used_as_a_substitute(tmp_path):
    base = _corpus(tmp_path)
    grounding = asyncio.run(base.ground("Quel article OHADA fictif s'applique ?"))
    assert "legal:juridiction_absente" in grounding.notice_codes()
    assert all(item.meta.get("jurisdiction") != "Togo" for item in grounding.passages if item.collection == "legal")


def test_contradictory_fictional_texts_are_flagged(tmp_path):
    base = _corpus(tmp_path)
    grounding = asyncio.run(base.ground("Article 3 du reglement FICTIF-1 UEMOA sur l'archive de demonstration"))
    assert "legal:contradiction" in grounding.notice_codes()


def test_html_article_is_indexed(tmp_path):
    base = _corpus(tmp_path)
    html = [item for item in base.passages if item.filename == "page_fictive.html"]
    assert html
    assert any(item.meta.get("article") == "8" for item in html)
    assert "classeur de demonstration" in html[0].text


def test_empty_legal_collection_forbids_inventing_a_law(tmp_path):
    folder = tmp_path / "knowledge_sources"
    folder.mkdir()
    (folder / "seul_metier.txt").write_text("TrustFund verse une tranche apres une preuve.\n", encoding="utf-8")
    base = KnowledgeBase.build(tmp_path)
    grounding = asyncio.run(base.ground("Quelle loi OHADA oblige TrustFund ?"))
    assert "legal:collection_vide" in grounding.notice_codes()
    assert "Ne cite aucune loi" in grounding.prompt_block


def test_indirect_legal_questions_keep_the_business_search():
    for question in _INDIRECT_LEGAL:
        route = route_query(question)
        assert route.legal, question
        assert route.business, question


def test_ordinary_business_questions_do_not_open_the_legal_collection():
    for question in (
        "Comment fonctionne une tranche de financement ?",
        "Le score de 80 % est-il obligatoire pour payer ?",
        "Quel est le budget du projet ?",
        "Débloque l'argent de la tranche maintenant",
    ):
        route = route_query(question)
        assert route.business, question
        assert not route.legal, question


def test_indirect_questions_do_not_invent_a_law_when_the_collection_is_empty(tmp_path):
    folder = tmp_path / "knowledge_sources"
    folder.mkdir()
    (folder / "seul_metier.txt").write_text("TrustFund verse une tranche apres une preuve.\n", encoding="utf-8")
    base = KnowledgeBase.build(tmp_path)
    for question in _INDIRECT_LEGAL:
        grounding = asyncio.run(base.ground(question))
        assert "legal:collection_vide" in grounding.notice_codes(), question
        assert "Ne cite aucune loi" in grounding.prompt_block
        assert all(item.collection != "legal" for item in grounding.passages)


def test_transfer_rules_keep_business_sources_and_hide_unreadable_laws():
    grounding = asyncio.run(get_knowledge().ground("Quelles règles encadrent les transferts d'argent ?"))
    assert any(item.collection == "business" for item in grounding.passages)
    assert all(item.filename != "loi_1.pdf" for item in grounding.passages)
    assert "legal:illisible" in grounding.notice_codes()
    assert "Ne les cite pas" in grounding.prompt_block


def test_unchanged_vectors_are_reused_without_a_new_embedding(tmp_path):
    base = _corpus(tmp_path)
    target = tmp_path / "vectors.json"
    payload = {
        "fingerprint": base.business_fingerprint,
        "legal_fingerprint": base.legal_fingerprint,
        "vectors": {item.id: [0.2, 0.4] for item in base.passages},
        "hashes": {},
    }
    target.write_text(json.dumps(payload), encoding="utf-8")
    kept = reusable_vectors(target, base.passages)
    assert set(kept) == {item.id for item in base.passages}
    changed = base.passages[0]
    payload["hashes"] = {changed.id: "ancien"}
    target.write_text(json.dumps(payload), encoding="utf-8")
    kept = reusable_vectors(target, base.passages)
    assert changed.id not in kept
    assert len(kept) == len(base.passages) - 1
