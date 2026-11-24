# API conventions

## REST shape
- Prefix: `/v1/...`. Breaking changes bump to `/v2/...`.
- POST for calculations (non-idempotent reasoning time, cacheable by body hash).
- Content-Type: `application/json` only. Reject other types with 415.

## Error shape (consistent across every endpoint)
```json
{
  "error": {
    "code": "INVALID_DIMENSION",
    "message": "Dimension must be between 0 and 10000 cm",
    "field": "items[0].width"
  }
}
```

- `code`: UPPER_SNAKE enum. Document in `apps/api/app/errors.py`.
- `message`: human-readable, safe to show end users.
- `field`: JSON path to the offending field, when applicable.

## Status codes
- 200: success
- 400: validation (bad shape, out-of-range, qty cap breach)
- 413: payload too large
- 415: unsupported media type
- 422: processable but semantically wrong (box larger than container is NOT this — it is a valid 200 with fitted=0)
- 429: rate limited
- 500: server error

## OpenAPI
- FastAPI auto-generates `/openapi.json`.
- Export to `packages/types/openapi.yaml` on build (`turbo run build` triggers).
- Generate TS types with `openapi-typescript` → `packages/types/src/api.ts`.
- Frontend imports types from `@packing-app/types`.

## Endpoints
### Phase A
- `POST /v1/pack` — items + container → load plan

### Later phases
- `POST /v1/best-box` — one order + box options → smallest/cheapest box
- `POST /v1/pallet` — cartons → pallet layer plan
- `POST /v1/container` — cartons → full container plan

## Versioning promise
- Non-breaking additions (new optional fields, new endpoints): same version.
- Breaking changes (remove / rename / semantic shift): new version prefix. Keep old live for 12 months after deprecation notice.
