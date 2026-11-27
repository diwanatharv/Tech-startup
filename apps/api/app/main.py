from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.middleware import SlowAPIMiddleware

from app.config import settings
from app.errors import ErrorCode, make_error
from app.middleware import limiter, setup_middleware
from app.routes import health, pack

MAX_BODY_BYTES = 1_000_000  # 1 MB


def create_app() -> FastAPI:
    app = FastAPI(
        title="packing-api",
        version="0.1.0",
        docs_url="/docs" if settings.env == "development" else None,
        redoc_url=None,
    )

    app.state.limiter = limiter
    app.add_middleware(SlowAPIMiddleware)
    setup_middleware(app)

    @app.middleware("http")
    async def enforce_body_constraints(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        if request.method == "POST":
            content_length = request.headers.get("content-length")
            if content_length:
                try:
                    if int(content_length) > MAX_BODY_BYTES:
                        return JSONResponse(
                            status_code=413,
                            content=make_error(
                                ErrorCode.PAYLOAD_TOO_LARGE,
                                "Request body exceeds 1 MB limit.",
                            ),
                        )
                except ValueError:
                    pass
            content_type = request.headers.get("content-type", "")
            if content_type and not content_type.startswith("application/json"):
                return JSONResponse(
                    status_code=415,
                    content=make_error(
                        ErrorCode.UNSUPPORTED_MEDIA_TYPE,
                        f"Expected application/json; got {content_type}.",
                    ),
                )
        return await call_next(request)

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request, exc: RequestValidationError
    ) -> Response:
        first = exc.errors()[0] if exc.errors() else {}
        loc = [str(p) for p in first.get("loc", [])]
        if loc and loc[0] == "body":
            loc = loc[1:]
        field = ".".join(loc) if loc else None
        message = str(first.get("msg", "Validation error."))
        code = ErrorCode.INVALID_QUANTITY if loc and loc[-1] == "qty" else ErrorCode.INVALID_DIMENSION
        return JSONResponse(
            status_code=400,
            content=make_error(code, message, field=field),
        )

    app.include_router(health.router)
    app.include_router(pack.router)

    @app.on_event("startup")
    async def warm_default_cache() -> None:
        # Spec section 4.1: landing auto-fires with Box 40x30x25 cm, qty 500
        # in 20ft_standard. Engine is slow on first run; warm the LRU so first
        # visitors never pay that cost.
        import asyncio

        from app.cache import ENGINE_VERSION, response_cache
        from app.containers import CONTAINER_PRESETS
        from app.engine.packer import pack as _pack
        from app.models import Item

        async def _warm() -> None:
            default_items = [Item(name="Box A", l=40, w=30, h=25, qty=500)]
            default_container = CONTAINER_PRESETS["20ft_standard"]
            # Match frontend field order exactly (apps/web/lib/api-client.ts +
            # calculator-form.tsx:submitForm) so the cache key matches.
            payload = (
                b'{"items":[{"name":"Box A","qty":500,"l":40,"w":30,"h":25}],'
                b'"container":{"type":"20ft_standard"}}'
            )
            key = response_cache.key_for(payload, ENGINE_VERSION)
            if response_cache.get(key) is not None:
                return
            try:
                result = await asyncio.to_thread(
                    _pack, default_items, default_container
                )
                response_cache.put(key, result)
            except Exception:  # pragma: no cover
                pass

        # Hold a reference so the task is not GC'd mid-flight.
        app.state.warm_task = asyncio.create_task(_warm())

    return app


app = create_app()
