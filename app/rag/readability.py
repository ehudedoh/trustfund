"""Contrôle le texte extrait avant qu'il n'entre dans une collection.

Un PDF illisible, incomplet ou seulement scanné n'est pas indexé.
L'OCR français est utilisé seulement s'il est installé sur la machine.
"""

import re
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path

from app.core.text import fold
from app.rag.extract import PageText, extract_path

_FR = {
    "au", "aux", "avec", "ce", "ces", "cette", "dans", "de", "des", "du",
    "elle", "elles", "en", "est", "et", "il", "ils", "la", "le", "les",
    "leur", "leurs", "ne", "nous", "ou", "par", "pas", "plus", "pour",
    "que", "qui", "se", "ses", "son", "sur", "un", "une", "tout", "toute",
    "tous", "present", "article", "loi", "decret", "entre", "ainsi", "dont",
    "peut", "sont", "aux", "dans", "cette",
}
_EN = {
    "the", "and", "of", "to", "for", "in", "on", "with", "is", "are", "an",
    "as", "by", "from", "that", "this", "be", "or", "at", "it", "its", "not",
    "can", "which", "account", "transaction", "program",
}
_WORDS = re.compile(r"[a-z]{2,}")


@dataclass(frozen=True)
class ReadResult:
    pages: list[PageText]
    reason: str = ""


@dataclass(frozen=True)
class SkippedSource:
    filename: str
    collection: str
    reason: str


def read_knowledge_file(path: Path, language: str) -> ReadResult:
    """Lit un PDF, un texte ou un HTML, puis écarte ce qui n'est pas exploitable."""
    try:
        if path.suffix.lower() == ".pdf":
            pages = _read_pdf(path)
        else:
            pages = extract_path(path)
    except Exception:
        return ReadResult([], "extraction")
    reason = _reject_reason(path, pages, language)
    if not reason:
        return ReadResult(_usable_pages(pages, language), "")
    if reason not in {"scan", "illisible"}:
        return ReadResult([], reason)
    recognized = ocr_french(path) if language == "fr" else None
    if recognized is None:
        return ReadResult([], "ocr_indisponible" if reason == "scan" else "illisible")
    second = _reject_reason(path, recognized, language)
    if second:
        return ReadResult([], second if second != "scan" else "illisible")
    return ReadResult(_usable_pages(recognized, language), "")


def ocr_french(path: Path) -> list[PageText] | None:
    """Reconnaît un scan en français. None si Tesseract ou le rendu PDF manque."""
    binary = shutil.which("tesseract")
    if not binary:
        return None
    try:
        import fitz
    except ImportError:
        return None
    try:
        document = fitz.open(path)
    except Exception:
        return None
    pages: list[PageText] = []
    try:
        for index, page in enumerate(document, start=1):
            image = page.get_pixmap(dpi=200).tobytes("png")
            completed = subprocess.run(
                [binary, "stdin", "stdout", "-l", "fra", "--psm", "6"],
                input=image,
                capture_output=True,
                timeout=120,
                check=False,
            )
            if completed.returncode != 0:
                continue
            text = completed.stdout.decode("utf-8", errors="replace").strip()
            if text:
                pages.append(PageText(page=index, text=text))
    except (OSError, subprocess.TimeoutExpired):
        return None
    finally:
        document.close()
    return pages or None


def readable(text: str, language: str) -> bool:
    folded = fold(text)
    letters = [char for char in folded if char.isalpha()]
    if len(letters) < 40:
        return False
    symbols = sum(
        1
        for char in text
        if not char.isalnum() and not char.isspace() and char not in ".,;:'\"«»!?()-–—"
    )
    if symbols / max(len(text), 1) > 0.08:
        return False
    if sum(char in "aeiouy" for char in letters) / len(letters) < 0.28:
        return False
    words = _WORDS.findall(folded)
    if not words:
        return False
    lexicon = _FR if language == "fr" else _EN | _FR
    hits = sum(1 for word in words if word in lexicon)
    if hits >= 2 and hits / len(words) >= 0.05:
        return True
    return len(words) >= 30 and hits / len(words) >= 0.08


def _read_pdf(path: Path) -> list[PageText]:
    import logging

    logging.getLogger("pypdf").setLevel(logging.ERROR)
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    if reader.is_encrypted:
        raise ValueError("pdf chiffre")
    pages: list[PageText] = []
    for index, page in enumerate(reader.pages, start=1):
        pages.append(PageText(page=index, text=page.extract_text() or ""))
    return pages


def _reject_reason(path: Path, pages: list[PageText], language: str) -> str:
    if not pages:
        return "scan" if _has_image(path) else "vide"
    substantial = [page for page in pages if sum(char.isalpha() for char in page.text) >= 40]
    if not substantial:
        return "scan" if _has_image(path) else "vide"
    good = [page for page in substantial if readable(page.text, language)]
    if not good:
        return "illisible"
    if len(good) / len(substantial) < 0.7:
        return "incomplet"
    return ""


def _usable_pages(pages: list[PageText], language: str) -> list[PageText]:
    return [page for page in pages if readable(page.text, language)]


def _has_image(path: Path) -> bool:
    if path.suffix.lower() != ".pdf":
        return False
    try:
        raw = path.read_bytes()
    except OSError:
        return False
    return b"/Image" in raw or b"/XObject" in raw
