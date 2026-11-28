"""Journaux structurés. Jamais de clé, ni de contenu financier ou personnel."""

import logging


class SecretRedactionFilter(logging.Filter):
    """Retire les secrets d'une ligne de journal avant qu'elle soit écrite."""

    def __init__(self, secrets: list[str]) -> None:
        super().__init__()
        self.secrets = secrets

    def filter(self, record: logging.LogRecord) -> bool:
        rendered = record.getMessage()
        redacted = rendered
        for secret in self.secrets:
            if secret in redacted:
                redacted = redacted.replace(secret, "[secret]")
        if redacted != rendered:
            record.msg = redacted
            record.args = ()
        return True


def configure_logging() -> None:
    """Configure un format unique pour le processus."""
    root = logging.getLogger()
    if root.handlers:
        return
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )


_SECRETS: list[str] = []
_FILTER = SecretRedactionFilter(_SECRETS)
_WRAPPED = False


def install_secret_filter(secrets: list[str]) -> None:
    """Retire les secrets de toute ligne, y compris celles capturées après le démarrage."""
    global _WRAPPED
    _SECRETS[:] = [item for item in secrets if item]
    if _WRAPPED:
        return
    original = logging.Handler.handle

    def handle(self, record: logging.LogRecord) -> bool:
        _FILTER.filter(record)
        return original(self, record)

    logging.Handler.handle = handle  # type: ignore[method-assign]
    _WRAPPED = True


def log_tool_call(request_id: str, tool_name: str, role: str, outcome: str) -> None:
    """Trace un appel d'outil sans ses arguments."""
    logging.getLogger("talk_ia.tools").info(
        "request_id=%s tool=%s role=%s outcome=%s",
        request_id,
        tool_name,
        role,
        outcome,
    )
