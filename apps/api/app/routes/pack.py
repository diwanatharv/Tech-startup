import asyncio
import logging

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from app.cache import ENGINE_VERSION, response_cache
from app.containers import CONTAINER_PRESETS
from app.engine.packer import pack
from app.errors import ErrorCode, make_error
from app.middleware import limiter
from app.models import PackRequest, PackResult

router = APIRouter(prefix="/v1")
logger = logging.getLogger(__name__)

# Guard against runaway packs (e.g. 0.1 cm cube at qty 5000). Engine stays single-threaded;
# this bounds the user-visible wait and frees the worker.
PACK_TIMEOUT_SECONDS = 15.0


@router.post("/pack", response_model=None)
@limiter.limit("60/minute")
async def pack_endpoint(
    request: Request, body: PackRequest
) -> PackResult | JSONResponse:
    container_type = body.container.type
    container = CONTAINER_PRESETS.get(container_type)
    if container is None:
        return JSONResponse(
            status_code=400,
            content=make_error(
                ErrorCode.UNKNOWN_CONTAINER,
                f"Unknown container type: {container_type}",
                field="container.type",
            ),
        )

    raw = await request.body()
    cache_key = response_cache.key_for(raw, ENGINE_VERSION)
    cached = response_cache.get(cache_key)
    if cached is not None:
        assert isinstance(cached, PackResult)
        return cached

    try:
        result: PackResult = await asyncio.wait_for(
            asyncio.to_thread(
                pack, body.items, container, body.container.max_weight_kg
            ),
            timeout=PACK_TIMEOUT_SECONDS,
        )
    except TimeoutError:
        logger.warning("Pack timeout: items=%d", sum(i.qty for i in body.items))
        return JSONResponse(
            status_code=503,
            content=make_error(
                ErrorCode.INTERNAL_ERROR,
                "Calculation took too long. Try fewer or larger boxes.",
            ),
        )
    except Exception:
        logger.exception("Engine failure")
        return JSONResponse(
            status_code=500,
            content=make_error(ErrorCode.INTERNAL_ERROR, "Something went wrong."),
        )

    response_cache.put(cache_key, result)
    return result
