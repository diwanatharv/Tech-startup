import type { Container, ContainerType } from "@packing-app/types";

// Mirror apps/api/app/containers.py. Must stay in sync.
export const CONTAINER_PRESETS: Record<ContainerType, Container> = {
  "20ft_standard": { l: 589, w: 234, h: 239 },
  "40ft_standard": { l: 1203, w: 234, h: 239 },
  "40ft_hc": { l: 1203, w: 234, h: 269 },
  "40ft_reefer": { l: 1157, w: 228, h: 222 },
  "40ft_open_top": { l: 1203, w: 234, h: 229 },
};

export const CONTAINER_ORDER: ContainerType[] = [
  "20ft_standard",
  "40ft_standard",
  "40ft_hc",
  "40ft_reefer",
  "40ft_open_top",
];
