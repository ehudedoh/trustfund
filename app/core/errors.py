"""Erreurs du fournisseur IA, traduites sans fuite d'information interne."""


class LLMError(Exception):
    """Erreur exploitable par l'API, sans détail du fournisseur."""

    def __init__(self, code: str) -> None:
        self.code = code
        self.http_status = _STATUS[code]
        self.public_message = _MESSAGE[code]
        super().__init__(code)


_STATUS = {
    "timeout": 504,
    "quota": 429,
    "invalid_key": 503,
    "unavailable": 503,
    "empty": 502,
    "blocked": 502,
    "provider": 502,
}

_MESSAGE = {
    "timeout": "Le modèle a mis trop de temps à répondre. Réessayez.",
    "quota": "Le service IA a atteint sa limite. Réessayez plus tard.",
    "invalid_key": "Le service IA n'est pas disponible. La configuration est incomplète.",
    "unavailable": "Le modèle est temporairement très demandé. Réessayez dans un instant.",
    "empty": "Le modèle n'a pas fourni de réponse exploitable.",
    "blocked": "La demande a été bloquée par le fournisseur IA.",
    "provider": "Le service IA a rencontré une erreur. Réessayez.",
}


def map_provider_exception(exc: Exception) -> LLMError:
    """Classe une exception du SDK sans recopier son message (il peut contenir un secret)."""
    name = type(exc).__name__.lower()
    status = getattr(exc, "status_code", None) or getattr(exc, "code", None)
    status_text = str(status).lower() if status is not None else ""
    detail = str(exc).lower()
    if "timeout" in name or status_text in {"408", "504"} or "timed out" in detail:
        return LLMError("timeout")
    if "503" in detail or "unavailable" in detail or "high demand" in detail:
        return LLMError("unavailable")
    if status_text == "429" or "resourceexhausted" in name or "quota" in name:
        return LLMError("quota")
    if status_text in {"401", "403"} or "permission" in name or "unauthenticated" in name:
        return LLMError("invalid_key")
    return LLMError("provider")
