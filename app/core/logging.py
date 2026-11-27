"""Journaux structurés. Jamais de clé, ni de contenu financier ou personnel."""

import logging


def configure_logging() -> None:
    """Configure un format unique pour le processus."""
    root = logging.getLogger()
    if root.handlers:
        return
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )


def log_tool_call(request_id: str, tool_name: str, role: str, outcome: str) -> None:
    """Trace un appel d'outil sans ses arguments."""
    logging.getLogger("talk_ia.tools").info(
        "request_id=%s tool=%s role=%s outcome=%s",
        request_id,
        tool_name,
        role,
        outcome,
    )
