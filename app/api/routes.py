"""Routes HTTP."""

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request

from app.api.deps import require_identity, require_internal_key, services_of
from app.core.identity import Identity
from app.core.errors import LLMError
from app.events.handler import handle_event
from app.rag.service import get_knowledge
from app.rag.trace import record_answer
from app.schemas.agents import AgentRequest
from app.schemas.api import (
    ChatIn,
    ChatOut,
    DecisionIn,
    DecisionOut,
    EventIn,
    EventOut,
    HealthOut,
    KnowledgeOut,
    SourceOut,
    UsageOut,
)
from app.schemas.roles import PRIVILEGED
from app.solana.reader import signature_is_valid

router = APIRouter()


@router.get("/health", response_model=HealthOut)
def health(request: Request) -> HealthOut:
    services = services_of(request)
    agents = [
        {"name": "orchestrator", "description": services.orchestrator.description, "active": True},
        *services.orchestrator.registry.statuses(),
    ]
    knowledge = _knowledge_status()
    return HealthOut(
        status="ok",
        demo_mode=services.settings.demo_mode,
        model=services.settings.talk_ia_model_name,
        agents=agents,
        knowledge=knowledge,
    )


@router.post("/api/v1/chat", response_model=ChatOut, dependencies=[Depends(require_internal_key)])
async def chat(body: ChatIn, request: Request, identity: Identity = Depends(require_identity)) -> ChatOut:
    services = services_of(request)
    if body.project_id and body.project_id not in identity.dossier_ids:
        raise HTTPException(status_code=403, detail="Ce dossier est hors de votre périmètre.")
    if len(body.message) > services.settings.max_message_chars:
        raise HTTPException(status_code=422, detail="Message trop long.")
    for attachment in body.attachments:
        if attachment.size_bytes is not None and attachment.size_bytes > services.settings.max_attachment_bytes:
            raise HTTPException(status_code=422, detail="Pièce jointe trop volumineuse.")
    session = _session(services, body, identity)
    history = [{"role": item.role, "content": item.content} for item in session.messages]
    history.append({"role": "user", "content": body.message})
    agent_request = AgentRequest(
        message=body.message,
        user_id=identity.user_id,
        role=identity.role,
        locale=body.locale,
        project_id=body.project_id,
        dossier_ids=list(identity.dossier_ids),
        attachments=[item.model_dump() for item in body.attachments],
        history=history,
        request_id=getattr(request.state, "request_id", ""),
    )
    try:
        result = await services.orchestrator.handle(agent_request)
    except LLMError as exc:
        raise HTTPException(status_code=exc.http_status, detail=exc.public_message) from None
    services.sessions.append(session.session_id, "user", body.message)
    services.sessions.append(session.session_id, "assistant", result.reply)
    if body.project_id:
        services.memory.remember(identity.user_id, "project_id", body.project_id)
    usage = UsageOut.model_validate(result.usage) if result.usage else None
    sources = [SourceOut.model_validate(item) for item in result.sources]
    record_answer(
        services.settings.answer_journal_path,
        {
            "request_id": agent_request.request_id,
            "role": identity.role,
            "project_id": body.project_id,
            "question": body.message,
            "reply": result.reply,
            "agent": result.agent_name,
            "tools": result.tools_used,
            "sources": [item.model_dump() for item in sources],
            "notices": result.notices,
        },
        [
            services.settings.gemini_api_key,
            services.settings.internal_api_key,
            services.settings.backend_api_key,
            services.settings.identity_signing_secret,
        ],
    )
    return ChatOut(
        session_id=session.session_id,
        reply=result.reply,
        model=result.model or services.settings.talk_ia_model_name,
        usage=usage,
        agent_used=result.agent_name,
        tools_used=result.tools_used,
        requires_human_review=result.requires_human_review,
        is_demo=services.settings.demo_mode,
        request_id=agent_request.request_id,
        sources=sources,
        notices=result.notices,
    )


def _knowledge_status() -> KnowledgeOut | None:
    try:
        base = get_knowledge()
    except Exception:
        return None
    return KnowledgeOut(
        documents=len({item.filename for item in base.passages}),
        passages=len(base.passages),
        embeddings=base.embeddings,
    )


@router.post(
    "/api/v1/events",
    response_model=EventOut,
    dependencies=[Depends(require_internal_key)],
)
async def events(body: EventIn, request: Request) -> EventOut:
    if body.signature and not signature_is_valid(body.signature):
        raise HTTPException(status_code=422, detail="Signature de transaction invalide.")
    payload = await handle_event(body, services_of(request))
    payload["request_id"] = getattr(request.state, "request_id", "")
    return EventOut.model_validate(payload)


@router.post(
    "/api/v1/anomalies/{anomaly_id}/decision",
    response_model=DecisionOut,
    dependencies=[Depends(require_internal_key)],
)
def decide(
    anomaly_id: str,
    body: DecisionIn,
    request: Request,
    identity: Identity = Depends(require_identity),
) -> DecisionOut:
    if identity.role not in PRIVILEGED:
        raise HTTPException(
            status_code=403,
            detail="Seul un financeur ou un administrateur peut enregistrer cette décision.",
        )
    journal = services_of(request).journal
    entry = journal.get(anomaly_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Anomalie introuvable.")
    if entry.dossier_id not in identity.dossier_ids:
        raise HTTPException(status_code=403, detail="Ce dossier est hors de votre périmètre.")
    from datetime import datetime, timezone

    entry.decision = body.decision
    entry.decision_role = identity.role
    entry.decision_at = datetime.now(timezone.utc)
    entry.decided_by = identity.user_id
    entry.status = body.decision
    journal.save(entry)
    return DecisionOut(
        anomaly_id=entry.id,
        status=entry.status,
        decision=entry.decision,
        decision_role=entry.decision_role,
    )


def _session(services, body: ChatIn, identity: Identity):
    if body.session_id:
        session = services.sessions.get(body.session_id)
        if session is None:
            raise HTTPException(status_code=404, detail="Session introuvable ou expirée.")
        if session.user_id != identity.user_id:
            raise HTTPException(status_code=403, detail="Cette session appartient à un autre utilisateur.")
        return session
    return services.sessions.create(identity.user_id, identity.role, body.locale, body.project_id)
