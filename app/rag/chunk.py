"""Découpe les pages en passages qui gardent document, section et page."""

import re
from dataclasses import dataclass, field

from app.rag.extract import PageText

_HEADING = re.compile(r"^(?:\d+(?:\.\d+)*)[.)]\s+\S.{2,110}$")
_ARTICLE_LINE = re.compile(r"^(?:article|art\.?)\s+[0-9]+\b", re.IGNORECASE)
_NOISE = re.compile(r"^(?:page|sur|\d{1,3})$", re.IGNORECASE)


@dataclass
class Passage:
    id: str
    document: str
    filename: str
    source_type: str
    version: str
    section: str
    page: int | None
    text: str
    collection: str = "business"
    meta: dict = field(default_factory=dict)


def chunk_document(
    filename: str,
    document: str,
    source_type: str,
    version: str,
    pages: list[PageText],
    *,
    size: int = 900,
    overlap: int = 140,
    collection: str = "business",
    meta: dict | None = None,
) -> list[Passage]:
    sections = _sections(pages)
    passages: list[Passage] = []
    slug = re.sub(r"[^a-z0-9]+", "-", filename.lower()).strip("-")
    for section, page, text in sections:
        for index, piece in enumerate(_windows(text, size, overlap)):
            passages.append(
                Passage(
                    id=f"{slug}-p{page or 0}-{len(passages)}-{index}",
                    document=document,
                    filename=filename,
                    source_type=source_type,
                    version=version,
                    section=section,
                    page=page,
                    text=piece,
                    collection=collection,
                    meta=dict(meta or {}),
                )
            )
    return passages


def _sections(pages: list[PageText]) -> list[tuple[str, int | None, str]]:
    current = "Introduction"
    blocks: list[tuple[str, int | None, list[str]]] = []
    for page in pages:
        for raw in page.text.splitlines():
            line = raw.strip()
            if not line or _NOISE.match(line):
                continue
            if _HEADING.match(line) or _caps(line) or _ARTICLE_LINE.match(line):
                current = line
                blocks.append((current, page.page, []))
                continue
            if not blocks or blocks[-1][0] != current or blocks[-1][1] != page.page:
                blocks.append((current, page.page, []))
            blocks[-1][2].append(line)
    return [(title, page, "\n".join(lines).strip()) for title, page, lines in blocks if lines]


def _caps(line: str) -> bool:
    letters = [ch for ch in line if ch.isalpha()]
    if len(line) < 8 or len(line) > 80 or len(letters) < 6:
        return False
    return sum(ch.isupper() for ch in letters) / len(letters) > 0.8


def _windows(text: str, size: int, overlap: int) -> list[str]:
    if len(text) <= size:
        return [text]
    parts = re.split(r"(?<=[.!?])\s+|\n+", text)
    windows: list[str] = []
    current = ""
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if current and len(current) + 1 + len(part) > size:
            windows.append(current)
            tail = current[-overlap:] if overlap else ""
            current = (tail + " " + part).strip()
        else:
            current = f"{current} {part}".strip()
    if current:
        windows.append(current)
    return windows or [text[:size]]
