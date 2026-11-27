"""Mémoire de travail par utilisateur. Volatile, remplaçable par une base."""


class MemoryService:
    def __init__(self) -> None:
        self._facts: dict[str, dict] = {}

    def read(self, user_id: str) -> dict:
        return dict(self._facts.get(user_id, {}))

    def remember(self, user_id: str, key: str, value: str) -> None:
        self._facts.setdefault(user_id, {})[key] = value
