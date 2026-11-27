"""Contrôles techniques : clé interne et limite de débit."""

import secrets
import time
from collections import defaultdict, deque


def keys_match(provided: str | None, expected: str) -> bool:
    """Compare deux secrets sans révéler leur longueur par une exception."""
    if not provided or not expected:
        return False
    if len(provided) != len(expected):
        return False
    return secrets.compare_digest(provided, expected)


class RateLimiter:
    """Limite fixe par fenêtre glissante, en mémoire."""

    def __init__(self, limit: int, window_seconds: int = 60) -> None:
        self.limit = limit
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        bucket = self._hits[key]
        while bucket and now - bucket[0] > self.window_seconds:
            bucket.popleft()
        if len(bucket) >= self.limit:
            return False
        bucket.append(now)
        return True
