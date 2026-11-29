"""Construction de l'application."""

from dataclasses import dataclass
from uuid import uuid4

from fastapi import FastAPI, Request

from app.agents.orchestrator import build_orchestrator
from app.anomalies.journal import build_journal
from app.api.routes import router
from app.backend.client import build_backend
from app.channels.base import TextChatChannel
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging, install_secret_filter
from app.core.security import RateLimiter
from app.documents.fetcher import build_document_fetcher
from app.llm import build_llm
from app.services.memory import MemoryService
from app.services.sessions import MemorySessionStore
from app.solana.reader import SolanaReader


@dataclass
class Services:
    settings: Settings
    llm: object
    solana: SolanaReader
    journal: object
    backend: object
    sessions: MemorySessionStore
    memory: MemoryService
    limiter: RateLimiter
    orchestrator: object
    text_channel: TextChatChannel
    document_fetcher: object


def create_app(
    settings: Settings | None = None,
    llm=None,
    solana: SolanaReader | None = None,
    journal=None,
    backend=None,
    sessions: MemorySessionStore | None = None,
    document_fetcher=None,
) -> FastAPI:
    configure_logging()
    settings = settings or get_settings()
    install_secret_filter(
        [
            settings.gemini_api_key,
            settings.internal_api_key,
            settings.identity_signing_secret,
            settings.identity_signing_secret_previous,
            settings.backend_api_key,
        ]
    )
    llm = llm or build_llm(settings)
    solana = solana or SolanaReader(
        settings.solana_rpc_url,
        settings.solana_network,
        settings.solana_timeout_seconds,
    )
    journal = journal if journal is not None else build_journal(settings.anomaly_journal_path)
    backend = backend or build_backend(settings)
    sessions = sessions or MemorySessionStore(settings.session_ttl_seconds)
    services = Services(
        settings=settings,
        llm=llm,
        solana=solana,
        journal=journal,
        backend=backend,
        sessions=sessions,
        memory=MemoryService(),
        limiter=RateLimiter(settings.rate_limit_per_minute),
        orchestrator=None,
        text_channel=TextChatChannel(),
        document_fetcher=document_fetcher or build_document_fetcher(settings),
    )
    services.orchestrator = build_orchestrator(llm, services)
    app = FastAPI(
        title="Talk ia",
        summary="Assistant de TrustFund. Lecture seule côté Solana, aucune décision de versement.",
        version="0.1.0",
    )
    app.state.services = services

    @app.middleware("http")
    async def request_id(request: Request, call_next):
        request.state.request_id = request.headers.get("X-Request-Id") or str(uuid4())
        response = await call_next(request)
        response.headers["X-Request-Id"] = request.state.request_id
        return response

    app.include_router(router)
    return app


app = create_app()
