import type { ApiErrorResponse, PackRequest, PackResult } from "@packing-app/types";
import { pack as localPack, type Item as EngineItem } from "@loadplot/engine";
import { CONTAINER_PRESETS } from "./containers";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

// Default: run the engine in-browser. The TS engine is parity-locked with the
// Python engine (10 005 single-SKU + 2 002 multi-SKU seeded cases, zero
// mismatches). Set `NEXT_PUBLIC_USE_REMOTE_ENGINE=1` to route through the
// Python FastAPI instead (useful when the paid API tier is on).
const USE_REMOTE =
  process.env.NEXT_PUBLIC_USE_REMOTE_ENGINE === "1" ||
  process.env.NEXT_PUBLIC_USE_REMOTE_ENGINE === "true";

export class ApiError extends Error {
  status: number;
  code: string;
  field?: string;
  constructor(status: number, body: ApiErrorResponse) {
    super(body.error.message);
    this.status = status;
    this.code = body.error.code;
    this.field = body.error.field;
  }
}

export async function packApi(
  payload: PackRequest,
  signal?: AbortSignal,
): Promise<PackResult> {
  if (!USE_REMOTE) return runLocal(payload);
  return runRemote(payload, signal);
}

function runLocal(payload: PackRequest): Promise<PackResult> {
  const container = CONTAINER_PRESETS[payload.container.type];
  if (!container) {
    return Promise.reject(
      new ApiError(400, {
        error: {
          code: "UNKNOWN_CONTAINER",
          message: `Unknown container preset: ${payload.container.type}`,
          field: "container.type",
        },
      }),
    );
  }
  const items: EngineItem[] = payload.items.map((i) => ({
    name: i.name,
    l: i.l,
    w: i.w,
    h: i.h,
    qty: i.qty,
  }));
  const result = localPack(items, container, payload.container.max_weight_kg);
  // Engine PackResult matches the API schema (fitted_count, unfit_count,
  // utilization_pct, container, placements) — no mapping needed.
  return Promise.resolve(result as PackResult);
}

async function runRemote(
  payload: PackRequest,
  signal?: AbortSignal,
): Promise<PackResult> {
  const response = await fetch(`${API_BASE}/v1/pack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    let body: ApiErrorResponse;
    try {
      body = (await response.json()) as ApiErrorResponse;
    } catch {
      body = {
        error: {
          code: "INTERNAL_ERROR",
          message: `Request failed with status ${response.status}`,
        },
      };
    }
    throw new ApiError(response.status, body);
  }

  return (await response.json()) as PackResult;
}
