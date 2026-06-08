from contextlib import asynccontextmanager
from pathlib import Path
from time import perf_counter

import structlog
from fastapi import FastAPI, Request
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.database import init_db
from app.limiter import limiter
from app.routers.auth import router as auth_router
from app.routers.entries import router as entries_router
from app.routers.insights import router as insights_router

logger = structlog.get_logger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="FastAPI Journal API", lifespan=lifespan)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    started = perf_counter()
    response = await call_next(request)
    elapsed_ms = round((perf_counter() - started) * 1000, 2)
    logger.info(
        "request.complete",
        method=request.method,
        path=request.url.path,
        status_code=response.status_code,
        elapsed_ms=elapsed_ms,
    )
    return response


app.include_router(auth_router)
app.include_router(entries_router)
app.include_router(insights_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/")
def root() -> RedirectResponse:
    return RedirectResponse(url="/app/")


FRONTEND_DIST_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"
FRONTEND_LEGACY_DIR = Path(__file__).resolve().parents[2] / "frontend"

if FRONTEND_DIST_DIR.is_dir():
    app.mount("/app", StaticFiles(directory=FRONTEND_DIST_DIR, html=True), name="frontend")
elif FRONTEND_LEGACY_DIR.is_dir():
    app.mount("/app", StaticFiles(directory=FRONTEND_LEGACY_DIR, html=True), name="frontend")
