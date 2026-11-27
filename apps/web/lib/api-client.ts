import type { ApiErrorResponse, PackRequest, PackResult } from "@packing-app/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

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
