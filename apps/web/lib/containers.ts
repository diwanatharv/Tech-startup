// Back-compat re-export. The canonical preset catalogue now lives in
// `./presets.ts`. Existing callers keep working through this file.

import {
  CONTAINER_PRESETS as _PRESETS,
  CONTAINER_ORDER as _ORDER,
  type ContainerPresetId,
} from "./presets";
import type { Container, ContainerType } from "@packing-app/types";

export const CONTAINER_PRESETS: Record<ContainerType, Container> =
  Object.fromEntries(
    (Object.keys(_PRESETS) as ContainerPresetId[]).map((k) => {
      const p = _PRESETS[k];
      return [k, { l: p.l, w: p.w, h: p.h }];
    }),
  ) as Record<ContainerType, Container>;

export const CONTAINER_ORDER: ContainerType[] = _ORDER as unknown as ContainerType[];
