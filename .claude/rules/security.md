# Security

## Input validation

- Every API endpoint validates via Pydantic. No raw dict access to request body.
- Payload cap: 1 MB. Reject with 413 Payload Too Large.
- Item-count cap per request: 5000. Reject with 400.
- Dimensions: `0 < x < 10000` cm. Weights: `0 < x < 100000` kg. Reject invalid with 422.

## Headers (middleware)

- CORS: allow only origins in env `ALLOWED_ORIGINS` (comma-separated). Dev may be `http://localhost:3000`.`
- Set: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Add CSP on the web app (Next.js middleware). No inline scripts except Next's hashed boot script.

## Secrets

- Never commit `.env*` files. `.env.example` has placeholder keys only.
- Prod secrets in Railway (API) and Vercel (web). Rotate anything leaked.

## Rate limiting

- Phase A: 60 req/min per IP on `/v1/pack` (use `slowapi`).
- Return 429 with `Retry-After` header.

## Frontend

- No `eval`. No `dangerouslySetInnerHTML`.
- Parse URL params (zod schema) before rendering 3D view. Reject out-of-range values silently (render empty state).

## Error messages

- Never leak stack traces in prod responses. Log full error; return `{"error": {"code": "INTERNAL_ERROR", "message": "Something went wrong"}}`.
