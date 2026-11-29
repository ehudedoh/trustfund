"""Choix d'agent, sans appel de modèle supplémentaire."""

from app.core.text import fold


def detect_intent(message: str, attachments: list | None = None) -> str:
    """Retourne le nom de l'agent spécialisé. L'utilisateur ne le voit pas comme interlocuteur."""
    text = fold(message)
    asks = any(word in text for word in ("analys", "examine", "decris", "scanne", "scanner", "verifi"))
    image = any(word in text for word in ("photo", "image", "visuel"))
    document = any(word in text for word in ("document", "facture", "recu", "justificatif", "ocr"))
    if attachments:
        kinds = {item.get("type") if isinstance(item, dict) else getattr(item, "type", None) for item in attachments}
        if asks and "image" in kinds:
            image = True
        if asks and "document" in kinds:
            document = True
    if asks and image:
        return "vision"
    if asks and document:
        return "document"
    explains = any(
        word in text
        for word in ("comment", "explique", "pourquoi", "fonctionne", "qu'est", "c'est quoi")
    )
    if any(word in text for word in ("budget", "depense", "depenses")) and not explains:
        return "financial"
    if any(word in text for word in ("anomalie", "anomalies")):
        return "antifraud"
    return "conversational"
