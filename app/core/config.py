"""Paramètres lus depuis l'environnement. Aucun secret n'est codé en dur."""

from decimal import Decimal
from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration de Talk ia.

    Les valeurs passées au constructeur l'emportent sur le fichier .env,
    ce qui permet aux tests d'isoler chaque scénario.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    gemini_api_key: str = ""
    talk_ia_model_name: str = "gemini-3.5-flash"
    internal_api_key: str = ""
    identity_signing_secret: str = ""
    identity_signing_secret_previous: str = ""
    identity_issuer: str = "trustfund-backend"
    identity_audience: str = "talk-ia"
    identity_max_ttl_seconds: int = 900
    identity_clock_skew_seconds: int = 30
    rate_limit_per_minute: int = 60
    session_ttl_seconds: int = 3600
    max_message_chars: int = 2000
    max_history_messages: int = 12
    max_tool_iterations: int = 4
    llm_timeout_seconds: float = 30
    max_attachment_bytes: int = 5_000_000
    backend_base_url: str = ""
    backend_api_key: str = ""
    solana_rpc_url: str = "https://api.devnet.solana.com"
    solana_network: Literal["devnet", "testnet", "mainnet-beta"] = "devnet"
    solana_timeout_seconds: float = 10
    demo_mode: bool = False
    amount_tolerance: Decimal = Decimal("0.01")
    anomaly_journal_path: str = "data/anomalies.jsonl"
    answer_journal_path: str = "data/answers.jsonl"
    knowledge_embed_model: str = "gemini-embedding-001"
    confidence_threshold: float = Field(default=80, ge=0, le=100)


@lru_cache
def get_settings() -> Settings:
    """Retourne la configuration du processus."""
    return Settings()
