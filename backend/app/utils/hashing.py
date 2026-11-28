import hashlib
from io import BytesIO

from PIL import Image


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def perceptual_hash(data: bytes) -> str:
    """8x8 average hash (pHash-compatible hex). Pillow-only, no numpy/scipy."""
    with Image.open(BytesIO(data)) as image:
        tiny = image.convert("L").resize((8, 8), Image.Resampling.LANCZOS)
        pixels = list(tiny.getdata())
    average = sum(pixels) / len(pixels)
    bits = "".join("1" if pixel > average else "0" for pixel in pixels)
    return f"{int(bits, 2):016x}"


def hamming_distance(hash_a: str, hash_b: str) -> int:
    return bin(int(hash_a, 16) ^ int(hash_b, 16)).count("1")


def proof_commitment(
    file_sha256: str, latitude: float, longitude: float, captured_at: str
) -> str:
    payload = f"{file_sha256}|{latitude:.6f}|{longitude:.6f}|{captured_at}".encode()
    return sha256_hex(payload)
