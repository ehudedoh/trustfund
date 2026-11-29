from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    auth,
    blockchain,
    dossiers,
    lia,
    notifications,
    profiles,
    projects,
    proofs,
    suppliers,
    tranches,
    transactions,
)

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(profiles.router, prefix="/profiles", tags=["profiles"])
api_router.include_router(dossiers.router, prefix="/dossiers", tags=["dossiers"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(suppliers.router, prefix="/suppliers", tags=["suppliers"])
api_router.include_router(tranches.router, prefix="/tranches", tags=["tranches"])
api_router.include_router(proofs.router, prefix="/proofs", tags=["proofs"])
api_router.include_router(lia.router, prefix="/lia", tags=["lia"])
api_router.include_router(blockchain.router, prefix="/blockchain", tags=["blockchain"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
