from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.exceptions import HTTPException

from app.config import settings
from app.errors import ErrorCode, make_error

limiter = Limiter(key_func=get_remote_address)


async def rate_limit_handler(_request: Request, _exc: Exception) -> Response:
    return JSONResponse(
        status_code=429,
        content=make_error(ErrorCode.RATE_LIMITED, "Too many requests. Please slow down."),
        headers={"Retry-After": "60"},
    )


def setup_middleware(app: FastAPI) -> None:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
        allow_credentials=False,
    )

    @app.middleware("http")
    async def security_headers(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    app.add_exception_handler(RateLimitExceeded, rate_limit_handler)


__all__ = ["HTTPException", "limiter", "setup_middleware"]
