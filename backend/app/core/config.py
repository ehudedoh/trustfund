from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "TrustFund API"
    app_env: str = "development"
    app_debug: bool = True
    api_v1_prefix: str = "/api/v1"

    frontend_url: str = "http://localhost:5173"
    backend_url: str = "http://localhost:8000"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""
    supabase_jwt_audience: str = "authenticated"
    proofs_bucket: str = "proofs"
    audio_bucket: str = "audio"
    proof_max_bytes: int = 10 * 1024 * 1024
    proof_allowed_mime: str = "image/jpeg,image/png,image/webp"

    solana_rpc_url: str = "https://api.devnet.solana.com"
    solana_network: str = "devnet"
    solana_program_id: str = ""
    solana_usdc_mint: str = ""
    solana_lia_keypair: str = ""

    elevenlabs_api_key: str = ""
    elevenlabs_voice_id: str = ""
    elevenlabs_model_id: str = ""

    lia_provider: str = ""
    lia_api_key: str = ""
    lia_model: str = ""

    talk_ia_url: str = ""
    talk_ia_internal_key: str = ""
    backend_api_key: str = ""
    identity_signing_secret: str = ""
    identity_issuer: str = "trustfund-backend"
    identity_audience: str = "talk-ia"


@lru_cache
def get_settings() -> Settings:
    return Settings()
