// Handwritten shared types. Mirror apps/api/app/models.py.
// Phase B: replace with openapi-typescript generation from apps/api/openapi.json.

export const CONTAINER_TYPES = [
  "20ft_standard",
  "40ft_standard",
  "40ft_hc",
  "40ft_reefer",
  "40ft_open_top",
] as const;

export type ContainerType = (typeof CONTAINER_TYPES)[number];

export interface Item {
  name: string;
  l: number;
  w: number;
  h: number;
  qty: number;
  weight?: number;
}

export interface ContainerInput {
  type: ContainerType;
  max_weight_kg?: number;
}

export interface PackRequest {
  items: Item[];
  container: ContainerInput;
}

export interface Container {
  l: number;
  w: number;
  h: number;
}

export interface Placement {
  item_name: string;
  x: number;
  y: number;
  z: number;
  l: number;
  w: number;
  h: number;
  rotation: 0 | 90;
}

export interface PackResult {
  fitted_count: number;
  unfit_count: number;
  utilization_pct: number;
  container: Container;
  placements: Placement[];
}

export interface ApiErrorBody {
  code: string;
  message: string;
  field?: string;
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}
