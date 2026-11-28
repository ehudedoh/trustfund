from io import BytesIO

from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings
from app.core.exceptions import AppError

_FORMAT_TO_MIME = {
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}


def validate_proof_image(data: bytes, declared_content_type: str | None) -> str:
    settings = get_settings()
    if len(data) == 0:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le fichier image est vide.",
            status_code=422,
        )
    if len(data) > settings.proof_max_bytes:
        raise AppError(
            code="VALIDATION_ERROR",
            message="L'image dépasse la taille maximale autorisée.",
            status_code=422,
        )
    try:
        with Image.open(BytesIO(data)) as image:
            image.verify()
        with Image.open(BytesIO(data)) as image:
            fmt = (image.format or "").upper()
    except (UnidentifiedImageError, OSError) as exc:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le fichier n'est pas une image autorisée.",
            status_code=422,
        ) from exc

    mime = _FORMAT_TO_MIME.get(fmt)
    allowed = {item.strip() for item in settings.proof_allowed_mime.split(",") if item.strip()}
    if mime is None or mime not in allowed:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Type d'image non autorisé.",
            status_code=422,
        )
    declared = (declared_content_type or "").split(";")[0].strip().lower()
    if declared in {"text/plain", "application/pdf", "application/json"}:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le type MIME déclaré n'est pas autorisé.",
            status_code=422,
        )
    return mime
