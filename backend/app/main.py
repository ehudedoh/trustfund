from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import AppError
from app.core.logging import configure_logging
from app.schemas.common import ErrorBody, ErrorResponse, HealthResponse

settings = get_settings()
configure_logging(settings.app_debug)


def _cors_origins() -> list[str]:
    raw = (settings.frontend_url or "http://localhost:5173").strip()
    origins = [item.strip() for item in raw.split(",") if item.strip()]
    extras: list[str] = []
    for origin in origins:
        if "://localhost" in origin:
            extras.append(origin.replace("://localhost", "://127.0.0.1", 1))
        if "://127.0.0.1" in origin:
            extras.append(origin.replace("://127.0.0.1", "://localhost", 1))
    return list(dict.fromkeys(origins + extras))


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    debug=settings.app_debug,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health() -> HealthResponse:
    return HealthResponse(status="ok", service=settings.app_name)


def _error_payload(code: str, message: str, details: dict | None = None) -> dict:
    body = ErrorResponse(
        error=ErrorBody(code=code, message=message, details=details or {})
    )
    return body.model_dump()


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=_error_payload(exc.code, exc.message, exc.details),
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=_error_payload(
            "VALIDATION_ERROR",
            "Les données fournies sont invalides.",
            {"errors": exc.errors()},
        ),
    )


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(
    _request: Request, exc: StarletteHTTPException
) -> JSONResponse:
    code = "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR"
    message = exc.detail if isinstance(exc.detail, str) else "Erreur HTTP."
    return JSONResponse(
        status_code=exc.status_code,
        content=_error_payload(code, message),
    )
