"""Canaux. Seul le chat texte est implémenté."""

from abc import ABC, abstractmethod


class Channel(ABC):
    name: str

    @abstractmethod
    async def receive_text(self, payload: str) -> str:
        """Transforme une entrée de canal en texte pour le cœur."""

    @abstractmethod
    async def deliver_text(self, text: str) -> None:
        """Remet un texte au canal. Ne fait pas d'envoi externe dans cette version."""


class TextChatChannel(Channel):
    """Le chat de l'application TrustFund. L'API HTTP porte déjà ce canal."""

    name = "text_chat"

    async def receive_text(self, payload: str) -> str:
        return payload

    async def deliver_text(self, text: str) -> None:
        return None


class VoiceChannel(Channel):
    """Transcription et synthèse vocale, non implémentées."""

    name = "voice"

    async def receive_text(self, payload: str) -> str:
        raise NotImplementedError("Le canal voix n'est pas encore disponible.")

    async def deliver_text(self, text: str) -> None:
        raise NotImplementedError("Le canal voix n'est pas encore disponible.")


class EmailNotificationChannel(Channel):
    """L'envoi d'emails est fait par le backend. Talk ia ne prépare qu'un brouillon."""

    name = "email"

    async def receive_text(self, payload: str) -> str:
        raise NotImplementedError("Talk ia ne reçoit pas d'emails.")

    async def deliver_text(self, text: str) -> None:
        raise NotImplementedError("Talk ia n'envoie pas d'emails.")


class SmsNotificationChannel(Channel):
    """L'envoi de SMS est fait par le backend. Talk ia ne prépare qu'un brouillon."""

    name = "sms"

    async def receive_text(self, payload: str) -> str:
        raise NotImplementedError("Talk ia ne reçoit pas de SMS.")

    async def deliver_text(self, text: str) -> None:
        raise NotImplementedError("Talk ia n'envoie pas de SMS.")
