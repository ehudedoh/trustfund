"""Extraction de texte des PDF et DOCX de référence. Bibliothèque standard seulement."""

import re
import zlib
from base64 import a85decode
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile


@dataclass
class PageText:
    page: int | None
    text: str


def extract_path(path: Path) -> list[PageText]:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        return _extract_pdf(path)
    if suffix == ".docx":
        return [PageText(page=None, text=_extract_docx(path))]
    if suffix in {".md", ".txt"}:
        return [PageText(page=None, text=_clean(path.read_text(encoding="utf-8")))]
    if suffix in {".html", ".htm"}:
        return [PageText(page=None, text=_extract_html(path))]
    return []


class _HtmlText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._skip = 0

    def handle_starttag(self, tag: str, attrs) -> None:
        if tag in {"script", "style"}:
            self._skip += 1
        if tag in {"p", "div", "h1", "h2", "h3", "li", "tr", "br", "article"}:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style"} and self._skip:
            self._skip -= 1
        if tag in {"p", "h1", "h2", "h3", "li", "tr"}:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if not self._skip:
            self.parts.append(data)


def _extract_html(path: Path) -> str:
    parser = _HtmlText()
    parser.feed(path.read_text(encoding="utf-8", errors="replace"))
    return _clean("".join(parser.parts))


def _extract_docx(path: Path) -> str:
    with ZipFile(path) as archive:
        xml = archive.read("word/document.xml")
    root = ET.fromstring(xml)
    paragraphs = []
    for paragraph in root.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p"):
        texts = [
            node.text or ""
            for node in paragraph.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t")
        ]
        line = _clean("".join(texts))
        if line:
            paragraphs.append(line)
    return "\n".join(paragraphs)


def _extract_pdf(path: Path) -> list[PageText]:
    data = path.read_bytes()
    objects = _objects(data)
    cmaps = _cmaps(objects)
    pages: list[PageText] = []
    for number, _body in _page_contents(objects):
        stream = _stream_bytes(objects.get(number, b""))
        if not stream:
            continue
        fonts = _page_fonts(objects, _page_object_for_contents(objects, number))
        text = _show_text(stream, fonts, cmaps)
        text = _clean(text)
        if sum(ch.isalpha() for ch in text) < 40:
            continue
        pages.append(PageText(page=len(pages) + 1, text=text))
    return pages


def _objects(data: bytes) -> dict[int, bytes]:
    found: dict[int, bytes] = {}
    for match in re.finditer(rb"(\d+)\s+0\s+obj\b", data):
        number = int(match.group(1))
        rest = data[match.end() :]
        stream_at = re.search(rb"stream\r?\n", rest)
        endobj = re.search(rb"endobj\b", rest)
        if endobj is None:
            continue
        if stream_at and stream_at.start() < endobj.start():
            stream_end = rest.find(b"endstream", stream_at.end())
            if stream_end < 0:
                continue
            endobj = re.search(rb"endobj\b", rest[stream_end:])
            if endobj is None:
                continue
            body = rest[: stream_end + endobj.start()]
        else:
            body = rest[: endobj.start()]
        found[number] = body
    return found


def _stream_bytes(body: bytes) -> bytes | None:
    match = re.search(rb"stream\r?\n", body)
    if not match:
        return None
    raw = body[match.end() :]
    end = raw.find(b"endstream")
    if end >= 0:
        raw = raw[:end]
    if raw.endswith(b"\r\n"):
        raw = raw[:-2]
    elif raw.endswith(b"\n"):
        raw = raw[:-1]
    header = body[: match.start()]
    filters = b""
    found = re.search(rb"/Filter\s*(\[[^\]]+\]|/[A-Za-z0-9]+)", header)
    if found:
        filters = found.group(1)
    try:
        if b"ASCII85Decode" in filters:
            raw = a85decode(raw, adobe=True)
        if b"FlateDecode" in filters or raw[:2] in {b"\x78\x9c", b"\x78\xda", b"\x78\x01"}:
            raw = zlib.decompress(raw)
    except Exception:
        return None
    return raw


def _cmaps(objects: dict[int, bytes]) -> dict[int, dict[int, str]]:
    maps: dict[int, dict[int, str]] = {}
    for number, body in objects.items():
        stream = _stream_bytes(body)
        if not stream or b"beginbfchar" not in stream and b"beginbfrange" not in stream:
            continue
        maps[number] = _parse_cmap(stream.decode("latin-1", errors="replace"))
    return maps


def _parse_cmap(text: str) -> dict[int, str]:
    mapping: dict[int, str] = {}
    for block in re.findall(r"beginbfchar(.*?)endbfchar", text, re.S):
        for match in re.finditer(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", block):
            source, dest = match.group(1), match.group(2)
            if len(source) > 4:
                continue
            mapping[int(source, 16)] = _unicode_hex(dest)
    for block in re.findall(r"beginbfrange(.*?)endbfrange", text, re.S):
        for match in re.finditer(
            r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>",
            block,
        ):
            start, end = int(match.group(1), 16), int(match.group(2), 16)
            base = _unicode_hex(match.group(3))
            if len(base) != 1 or end < start or end - start > 512:
                continue
            code = ord(base)
            for offset, source in enumerate(range(start, end + 1)):
                mapping[source] = chr(code + offset)
    return mapping


def _unicode_hex(value: str) -> str:
    raw = bytes.fromhex(value)
    if len(raw) >= 2 and len(raw) % 2 == 0:
        return raw.decode("utf-16-be", errors="replace")
    return raw.decode("latin-1", errors="replace")


def _page_contents(objects: dict[int, bytes]) -> list[tuple[int, bytes]]:
    order: list[int] = []
    for body in objects.values():
        if b"/Type/Pages" not in body and b"/Type /Pages" not in body:
            continue
        kids = re.search(rb"/Kids\s*\[([^\]]+)\]", body)
        if not kids:
            continue
        ids = [int(item) for item in re.findall(rb"(\d+)\s+0\s+R", kids.group(1))]
        if len(ids) > len(order):
            order = ids
    contents: list[tuple[int, bytes]] = []
    for page_id in order:
        body = objects.get(page_id, b"")
        for content_id in _content_ids(body):
            contents.append((content_id, body))
    if contents:
        return contents
    for number, body in objects.items():
        stream = _stream_bytes(body)
        if stream and (b"Tj" in stream or b"TJ" in stream):
            contents.append((number, b""))
    return contents


def _content_ids(page_body: bytes) -> list[int]:
    match = re.search(rb"/Contents\s+(\d+)\s+0\s+R", page_body)
    if match:
        return [int(match.group(1))]
    array = re.search(rb"/Contents\s*\[([^\]]+)\]", page_body)
    if not array:
        return []
    return [int(item) for item in re.findall(rb"(\d+)\s+0\s+R", array.group(1))]


def _page_object_for_contents(objects: dict[int, bytes], content_id: int) -> bytes:
    needle = f"/Contents {content_id} 0 R".encode()
    for body in objects.values():
        if needle in body:
            return body
    return b""


def _page_fonts(objects: dict[int, bytes], page_body: bytes) -> dict[str, int]:
    """Nom de police du flux (/F1) vers l'objet ToUnicode."""
    resources = page_body
    match = re.search(rb"/Resources\s+(\d+)\s+0\s+R", page_body)
    if match:
        resources = objects.get(int(match.group(1)), b"")
    font_ref = re.search(rb"/Font\s+(\d+)\s+0\s+R", resources)
    font_body = objects.get(int(font_ref.group(1)), b"") if font_ref else resources
    fonts: dict[str, int] = {}
    for name, obj in re.findall(rb"/(F\d+)\s+(\d+)\s+0\s+R", font_body):
        font_obj = objects.get(int(obj), b"")
        uni = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", font_obj)
        if uni:
            fonts[name.decode()] = int(uni.group(1))
    return fonts


_OP = re.compile(
    rb"/(F\d+)\s+[0-9.]+\s+Tf"
    rb"|(\((?:\\.|[^\\)])*\))\s*Tj"
    rb"|<([0-9A-Fa-f\s]+)>\s*Tj"
    rb"|\[((?:\\.|[^]\\])*)\]\s*TJ",
    re.S,
)


def _show_text(stream: bytes, fonts: dict[str, int], cmaps: dict[int, dict[int, str]]) -> str:
    current = ""
    lines: list[str] = []
    for match in _OP.finditer(stream):
        font, literal, hex_one, array = match.groups()
        if font:
            current = font.decode()
            continue
        cmap = cmaps.get(fonts.get(current, -1), {})
        if literal is not None:
            lines.append(_literal(literal))
        elif hex_one is not None:
            lines.append(_hex_text(hex_one, cmap))
        elif array is not None:
            lines.append(_array_text(array, cmap))
    return "\n".join(line for line in lines if line.strip())


def _literal(raw: bytes) -> str:
    inner = raw[1:-1]
    inner = re.sub(rb"\\([0-7]{1,3})", lambda item: bytes([int(item.group(1), 8) & 0xFF]), inner)
    inner = (
        inner.replace(rb"\n", b"\n")
        .replace(rb"\r", b"")
        .replace(rb"\t", b"\t")
        .replace(rb"\(", b"(")
        .replace(rb"\)", b")")
        .replace(rb"\\", b"\\")
    )
    return inner.decode("latin-1", errors="replace")


def _hex_text(raw: bytes, cmap: dict[int, str]) -> str:
    token = re.sub(rb"\s+", b"", raw)
    try:
        data = bytes.fromhex(token.decode("ascii"))
    except ValueError:
        return ""
    if cmap:
        return "".join(cmap.get(byte, "") for byte in data)
    return data.decode("latin-1", errors="replace")


def _array_text(raw: bytes, cmap: dict[int, str]) -> str:
    parts: list[str] = []
    for match in re.finditer(rb"\((?:\\.|[^\\)])*\)|<([0-9A-Fa-f\s]+)>", raw):
        piece = match.group(0)
        if piece.startswith(b"("):
            parts.append(_literal(piece))
        else:
            parts.append(_hex_text(match.group(1), cmap))
    return "".join(parts)


def _clean(text: str) -> str:
    text = (
        text.replace("\x92", "'")
        .replace("\x91", "'")
        .replace("\x93", '"')
        .replace("\x94", '"')
        .replace("\x96", "-")
        .replace("\x97", "-")
        .replace("\xa0", " ")
    )
    text = "".join(ch if ch == "\n" or ch >= " " else " " for ch in text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r" *\n *", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()
