"""Collection juridique. Les champs absents restent vides : Lia ne les invente pas."""

import json
import re
from dataclasses import dataclass

from app.core.text import fold
from app.rag.chunk import Passage
from app.rag.extract import PageText
from app.rag.index import tokens
from app.rag.tensions import Notice

# Valeurs canoniques connues. Toute autre valeur écrite dans les métadonnées est conservée telle quelle.
JURISDICTIONS = {
    "togo": "Togo",
    "umoa": "UMOA",
    "uemoa": "UEMOA",
    "ohada": "OHADA",
}

META_KEYS = (
    "title",
    "instrument_number",
    "country",
    "jurisdiction",
    "authority",
    "adopted_on",
    "published_on",
    "effective_on",
    "article",
    "chapter",
    "status",
    "amending_reference",
    "source",
    "instrument",
)

_SUFFIXES = {".pdf", ".docx", ".txt", ".md", ".html", ".htm"}
_ARTICLE = re.compile(r"^(?:article|art\.?)\s+([0-9]+(?:\s*(?:et|a|-)\s*[0-9]+)?)\b", re.IGNORECASE)
_INSTRUMENT = re.compile(r"^(loi|decret|arrete|reglement|instruction)\b", re.IGNORECASE)
_FRONT = re.compile(r"\A---\s*\n(.*?)\n---\s*\n?", re.S)
_NUMBER = re.compile(r"\b(?:article|art\.?)\s+([0-9]+)\b", re.IGNORECASE)

_LEGAL_MARKERS = (
    "juridique",
    "juriste",
    " loi",
    "loi ",
    "lois",
    "decret",
    "arrete",
    "instruction",
    "ohada",
    "uemoa",
    "umoa",
    "article",
    "obligation legale",
    "conformite",
    "droit togolais",
    "droit communautaire",
    "code ",
)
_BOTH_MARKERS = ("conserver", "conservation", "donnee personnelle", "donnees personnelles", "precaution")
# Termes qui portent un sujet juridique même sans nommer une loi.
# « reglement » seul désigne un texte ; « reglementaire » ne le remplace pas.
_EXPLICIT_TERMS = {"loi", "lois", "decret", "arrete", "reglement", "instruction", "article"}
_INDIRECT_TERMS = {
    "identite",
    "passeport",
    "kyc",
    "blanchiment",
    "sanction",
    "amende",
    "licence",
    "agrement",
    "reglementaire",
    "conformite",
    "transfert",
    "virement",
    "rgpd",
}


@dataclass(frozen=True)
class Route:
    business: bool
    legal: bool
    solana: bool = False
    jurisdiction: str = ""
    article: str = ""


def is_legal_file(path) -> bool:
    name = path.name.lower()
    return path.suffix.lower() in _SUFFIXES and not name.endswith(".meta.json") and name != "exemple.meta.json"


def load_metadata(path) -> dict:
    """Fusionne le fichier .meta.json voisin et, pour le texte, l'en-tête Markdown."""
    meta = _read_json(path.with_suffix(path.suffix + ".meta.json"))
    if not meta:
        meta = _read_json(path.parent / f"{path.stem}.meta.json")
    return sanitize(meta)


def strip_front_matter(pages: list[PageText]) -> tuple[list[PageText], dict]:
    if not pages:
        return pages, {}
    found, body = _front_matter(pages[0].text)
    if not found:
        return pages, {}
    updated = [PageText(page=pages[0].page, text=body), *pages[1:]]
    return updated, sanitize(found)


def sanitize(raw: dict | None) -> dict:
    if not isinstance(raw, dict):
        return {}
    clean: dict[str, str] = {}
    for key in META_KEYS:
        value = raw.get(key)
        if value is None:
            continue
        text = str(value).strip()
        if not text:
            continue
        if key == "jurisdiction":
            text = canonical_jurisdiction(text)
        clean[key] = text
    return clean


def canonical_jurisdiction(value: str) -> str:
    folded = fold(value).replace("-", " ").strip()
    return JURISDICTIONS.get(folded, value.strip())


def jurisdiction_in_query(query: str) -> str:
    text = fold(query)
    for key, label in JURISDICTIONS.items():
        if key in text:
            return label
    return ""


def article_in_query(query: str) -> str:
    match = _NUMBER.search(query)
    return match.group(1) if match else ""


def route_query(query: str) -> Route:
    text = f" {fold(query)} "
    terms = _terms(text)
    explicit = _explicit_legal(text, terms)
    indirect = _indirect_legal(text, terms)
    legal = explicit or indirect
    solana = (
    bool(terms & {"solana", "spl", "lamport", "lamports"})
    or ("token" in terms and "2022" in terms)
    or "token2022" in terms)
    statute = bool(terms & {"loi", "lois", "decret", "arrete", "article", "ohada", "uemoa", "umoa"}) or any(
        marker in text for marker in ("juridique", "juriste", "droit togolais", "droit communautaire")
    )
    if solana and not statute:
        legal = False
        explicit = False
    business_topic = any(
        word in text for word in ("trustfund", "tranche", "justificatif", "beneficiaire", "financeur", "preuve", "paiement")
    )
    # Une loi citée expressément ne mélange pas le métier, sauf si la question en parle aussi.
    # Une question Solana n'ouvre pas la collection métier ni la collection juridique.
    business = not explicit or business_topic or indirect
    if solana and not business_topic:
        business = False
    if not legal and not solana:
        business = True
    return Route(
        business=business,
        legal=legal,
        solana=solana,
        jurisdiction=jurisdiction_in_query(query),
        article=article_in_query(query),
    )


def _terms(text: str) -> set[str]:
    folded = set()
    for word in tokens(text):
        if len(word) > 4 and word.endswith("s"):
            word = word[:-1]
        folded.add(word)
    return folded


def _explicit_legal(text: str, terms: set[str]) -> bool:
    if any(marker in text for marker in _LEGAL_MARKERS):
        return True
    return bool(terms & _EXPLICIT_TERMS)


def _indirect_legal(text: str, terms: set[str]) -> bool:
    if any(marker in text for marker in _BOTH_MARKERS):
        return True
    if terms & _INDIRECT_TERMS:
        return True
    return "donnee" in terms and bool(terms & {"personnel", "sensible", "prive", "privee"})


def enrich(passage: Passage) -> None:
    """Complète article et type d'acte seulement s'ils sont écrits dans le titre de section."""
    meta = passage.meta
    article = _from_heading(_ARTICLE, passage.section)
    if article and not meta.get("article"):
        meta["article"] = article
    instrument = _from_heading(_INSTRUMENT, fold(passage.section))
    if instrument and not meta.get("instrument"):
        meta["instrument"] = instrument


def same_article(passage: Passage, article: str) -> bool:
    if not article:
        return True
    own = str(passage.meta.get("article") or "")
    return own.split()[0] == article if own else False


def same_jurisdiction(passage: Passage, jurisdiction: str) -> bool:
    if not jurisdiction:
        return True
    return canonical_jurisdiction(str(passage.meta.get("jurisdiction") or "")) == jurisdiction


def legal_notices(query: str, passages: list[Passage], catalog: list[Passage]) -> list[Notice]:
    route = route_query(query)
    if not route.legal:
        return []
    found: list[Notice] = []
    if not catalog:
        found.append(
            Notice(
                "legal:collection_vide",
                "undefined",
                "Aucun document juridique n'est indexé. Ne cite aucune loi, aucun article et aucune obligation. "
                "Dis qu'un juriste doit vérifier.",
            )
        )
        return found
    if route.jurisdiction and not any(same_jurisdiction(item, route.jurisdiction) for item in catalog):
        found.append(
            Notice(
                "legal:juridiction_absente",
                "undefined",
                f"Aucun passage indexé pour la juridiction {route.jurisdiction}. "
                "Ne le remplace pas par le droit d'une autre juridiction.",
            )
        )
    if route.article and not any(same_article(item, route.article) for item in catalog):
        found.append(
            Notice(
                "legal:article_absent",
                "undefined",
                f"L'article {route.article} demandé n'est pas dans les documents indexés. Ne l'invente pas.",
            )
        )
    eligible = [
        item
        for item in catalog
        if same_jurisdiction(item, route.jurisdiction) and same_article(item, route.article)
    ]
    if any(_unverified(item) for item in (passages or eligible)):
        found.append(
            Notice(
                "legal:non_verifie",
                "undefined",
                "Une date ou un statut manque dans les métadonnées. Dis qu'ils ne sont pas vérifiés. "
                "Ne traite pas un texte ancien comme encore applicable.",
            )
        )
    if _conflicts(passages):
        found.append(
            Notice(
                "legal:contradiction",
                "contradiction",
                "Deux passages juridiques indexés portent le même numéro d'acte et le même article, "
                "avec des contenus ou des statuts différents. Signale l'écart. Ne choisis pas.",
            )
        )
    return found


def describe(passage: Passage) -> str:
    meta = passage.meta
    bits = [passage.document, "collection juridique"]
    if meta.get("instrument"):
        bits.append(str(meta["instrument"]))
    if meta.get("instrument_number"):
        bits.append(f"n° {meta['instrument_number']}")
    if meta.get("jurisdiction"):
        bits.append(str(meta["jurisdiction"]))
    if meta.get("authority"):
        bits.append(f"autorite {meta['authority']}")
    if meta.get("article"):
        bits.append(f"article {meta['article']}")
    if meta.get("chapter"):
        bits.append(f"chapitre {meta['chapter']}")
    bits.append(f"page {passage.page}" if passage.page else "page non numerotee")
    if meta.get("status"):
        bits.append(f"statut {meta['status']}")
    else:
        bits.append("statut non renseigne")
    for label, key in (
        ("adoption", "adopted_on"),
        ("publication", "published_on"),
        ("entree en vigueur", "effective_on"),
    ):
        if meta.get(key):
            bits.append(f"{label} {meta[key]}")
    if meta.get("amending_reference"):
        bits.append(f"texte modificatif {meta['amending_reference']}")
    if meta.get("source"):
        bits.append(f"source {meta['source']}")
    return " | ".join(bits)


def public_meta(passage: Passage) -> dict:
    meta = passage.meta
    return {
        "collection": passage.collection,
        "article": meta.get("article") or "",
        "jurisdiction": meta.get("jurisdiction") or "",
        "instrument": meta.get("instrument") or "",
        "instrument_number": meta.get("instrument_number") or "",
        "status": meta.get("status") or "",
        "authority": meta.get("authority") or "",
        "country": meta.get("country") or "",
        "chapter": meta.get("chapter") or "",
        "adopted_on": meta.get("adopted_on") or "",
        "published_on": meta.get("published_on") or "",
        "effective_on": meta.get("effective_on") or "",
        "amending_reference": meta.get("amending_reference") or "",
        "source": meta.get("source") or "",
    }


def _unverified(passage: Passage) -> bool:
    meta = passage.meta
    return not meta.get("status") or not meta.get("effective_on")


def _conflicts(passages: list[Passage]) -> bool:
    groups: dict[tuple, list[Passage]] = {}
    for passage in passages:
        meta = passage.meta
        number = meta.get("instrument_number")
        article = meta.get("article")
        jurisdiction = meta.get("jurisdiction") or ""
        if not number or not article:
            continue
        groups.setdefault((number, article, jurisdiction), []).append(passage)
    for group in groups.values():
        if len(group) < 2:
            continue
        statuses = {item.meta.get("status") or "" for item in group}
        texts = {fold(item.text) for item in group}
        if len(statuses) > 1 or len(texts) > 1:
            return True
    return False


def _from_heading(pattern: re.Pattern, heading: str) -> str:
    match = pattern.match(heading.strip())
    return match.group(1) if match else ""


def _front_matter(text: str) -> tuple[dict, str]:
    match = _FRONT.match(text)
    if not match:
        return {}, text
    raw: dict[str, str] = {}
    for line in match.group(1).splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        raw[key.strip()] = value.strip()
    return raw, text[match.end() :]


def _read_json(path) -> dict:
    if not path.is_file():
        return {}
    try:
        loaded = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    return loaded if isinstance(loaded, dict) else {}
