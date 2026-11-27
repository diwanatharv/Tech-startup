from enum import StrEnum

from pydantic import BaseModel


class ErrorCode(StrEnum):
    INVALID_DIMENSION = "INVALID_DIMENSION"
    INVALID_QUANTITY = "INVALID_QUANTITY"
    UNKNOWN_CONTAINER = "UNKNOWN_CONTAINER"
    PAYLOAD_TOO_LARGE = "PAYLOAD_TOO_LARGE"
    UNSUPPORTED_MEDIA_TYPE = "UNSUPPORTED_MEDIA_TYPE"
    RATE_LIMITED = "RATE_LIMITED"
    INTERNAL_ERROR = "INTERNAL_ERROR"


class ErrorBody(BaseModel):
    code: ErrorCode
    message: str
    field: str | None = None


class ErrorResponse(BaseModel):
    error: ErrorBody


def make_error(code: ErrorCode, message: str, field: str | None = None) -> dict[str, object]:
    return ErrorResponse(
        error=ErrorBody(code=code, message=message, field=field)
    ).model_dump(exclude_none=True)
