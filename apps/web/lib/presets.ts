/**
 * Loadplot preset catalogue — containers, trucks, pallets, custom.
 *
 * Rules (locked by brief):
 *  - Every preset carries ≥ 2 public source URLs and the ISO date the dims
 *    were last checked. See `sources` + `checked`.
 *  - Dimensions are *typical* internal sizes. The note "Typical size. Check
 *    your own equipment." is shown on every picker card; users can always
 *    override the numbers in the form.
 *  - Never retype these values from memory — only edit when a source URL is
 *    added or updated, and re-check the date.
 */

export type SpaceType = "container" | "truck" | "pallet" | "custom";

export interface SpacePreset {
  /** Stable machine id (snake_case). Also carried in URLs + API payloads. */
  id: string;
  type: SpaceType;
  /** Human label used in UIs and share links. */
  name: string;
  /** Short region tag for grouping. "intl" = international standard. */
  region: "intl" | "us" | "eu" | "global";
  /** Internal loadable length, cm. */
  l: number;
  /** Internal loadable width, cm. */
  w: number;
  /** Internal loadable height, cm. */
  h: number;
  /** Door opening (where it matters — containers, trucks). Optional. */
  door?: { w: number; h: number };
  /** Max payload the equipment supports, kg. Shown on cards and used as the
   *  default `max_weight_kg` rule. Users can override. */
  max_payload_kg?: number;
  /** Pallet-only. Height of the empty pallet, cm. Added to load height when
   *  `height_mode === "load_only"`. */
  deck_height_cm?: number;
  /** Public reference URLs — brief requires ≥ 2. */
  sources: readonly [string, string, ...string[]];
  /** ISO date (YYYY-MM-DD) these numbers were last cross-checked. */
  checked: string;
  /** Short caveat shown next to the numbers on every card. */
  note: string;
}

const CHECKED = "2026-11-28" as const;
const NOTE = "Typical size. Check your own equipment." as const;

// ───────── Containers ────────────────────────────────────────────────────────
// Sources repeat across the family because the same shipping-line and WSC
// spec pages cover every length class.
const CONTAINER_SOURCES = [
  "https://www.maersk.com/transportation-services/dry-containers",
  "https://www.worldshipping.org/about-the-industry/containers",
  "https://www.container-container.com/en/container-sizes",
] as const;

const REEFER_SOURCES = [
  "https://www.maersk.com/transportation-services/reefer",
  "https://www.hapag-lloyd.com/en/products/fleet/container/reefer.html",
] as const;

const OPEN_TOP_SOURCES = [
  "https://www.maersk.com/transportation-services/special-cargo/open-top",
  "https://www.hapag-lloyd.com/en/products/fleet/container/open-top.html",
] as const;

export const CONTAINER_PRESETS = {
  "20ft_standard": {
    id: "20ft_standard",
    type: "container",
    name: "20ft standard",
    region: "intl",
    l: 589,
    w: 234,
    h: 239,
    door: { w: 234, h: 228 },
    max_payload_kg: 28230,
    sources: CONTAINER_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  "40ft_standard": {
    id: "40ft_standard",
    type: "container",
    name: "40ft standard",
    region: "intl",
    l: 1203,
    w: 234,
    h: 239,
    door: { w: 234, h: 228 },
    max_payload_kg: 26700,
    sources: CONTAINER_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  "40ft_hc": {
    id: "40ft_hc",
    type: "container",
    name: "40ft high cube",
    region: "intl",
    l: 1203,
    w: 234,
    h: 269,
    door: { w: 234, h: 258 },
    max_payload_kg: 26500,
    sources: CONTAINER_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  "40ft_reefer": {
    id: "40ft_reefer",
    type: "container",
    name: "40ft reefer",
    region: "intl",
    l: 1157,
    w: 228,
    h: 222,
    door: { w: 228, h: 222 },
    max_payload_kg: 29000,
    sources: REEFER_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  "40ft_open_top": {
    id: "40ft_open_top",
    type: "container",
    name: "40ft open top",
    region: "intl",
    l: 1203,
    w: 234,
    h: 229,
    door: { w: 234, h: 228 },
    max_payload_kg: 26500,
    sources: OPEN_TOP_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
} as const satisfies Record<string, SpacePreset>;

export type ContainerPresetId = keyof typeof CONTAINER_PRESETS;

export const CONTAINER_ORDER: ContainerPresetId[] = [
  "20ft_standard",
  "40ft_standard",
  "40ft_hc",
  "40ft_reefer",
  "40ft_open_top",
];

// ───────── Trucks ────────────────────────────────────────────────────────────
// US — Great Dane trailer spec sheets + DAT freight reference.
const US_DRY_VAN_SOURCES = [
  "https://www.greatdanetrailers.com/trailers/dry-vans/champion/",
  "https://www.dat.com/blog/dry-van-trailer-dimensions-and-weight-limits",
] as const;

// US box trucks — Penske + Ryder public spec pages.
const US_BOX_TRUCK_SOURCES = [
  "https://www.pensketruckrental.com/truck-rentals/commercial-trucks/",
  "https://www.ryder.com/en/vehicles/trucks",
] as const;

// US high-roof cargo van — Mercedes Sprinter + Ford Transit spec pages.
const US_CARGO_VAN_SOURCES = [
  "https://www.mbvans.com/en/sprinter/cargo-van",
  "https://www.ford.com/commercial-trucks/transit-cargo-van/specifications/",
] as const;

// EU curtainsider / mega — Krone + Schmitz Cargobull spec sheets.
const EU_TRAILER_SOURCES = [
  "https://www.krone-trailer.com/english/products/curtainsiders/",
  "https://www.cargobull.com/en/products/curtainsider",
] as const;

const EU_MEGA_SOURCES = [
  "https://www.krone-trailer.com/english/products/mega-liner/",
  "https://www.cargobull.com/en/products/mega",
] as const;

// EU rigid + van — Mercedes-Benz Trucks + MAN spec pages.
const EU_RIGID_SOURCES = [
  "https://www.mercedes-benz-trucks.com/en_GB/models/atego.html",
  "https://www.man.eu/mt/en/trucks/tgl/tgl-truck.html",
] as const;

const EU_SMALL_VAN_SOURCES = [
  "https://www.mercedes-benz-vans.co.uk/sprinter/panel-van.html",
  "https://www.iveco.com/uk/products/pages/the-new-daily.aspx",
] as const;

export const TRUCK_PRESETS = {
  us_53ft_dry_van: {
    id: "us_53ft_dry_van",
    type: "truck",
    name: "US 53 ft dry van",
    region: "us",
    // 53' × 8'2" × 9'2" interior ≈ 1614 × 249 × 279 cm.
    l: 1614,
    w: 249,
    h: 279,
    door: { w: 249, h: 272 },
    max_payload_kg: 20000,
    sources: US_DRY_VAN_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_48ft_dry_van: {
    id: "us_48ft_dry_van",
    type: "truck",
    name: "US 48 ft dry van",
    region: "us",
    l: 1463,
    w: 249,
    h: 279,
    door: { w: 249, h: 272 },
    max_payload_kg: 20000,
    sources: US_DRY_VAN_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_26ft_box_truck: {
    id: "us_26ft_box_truck",
    type: "truck",
    name: "26 ft box truck",
    region: "us",
    l: 792,
    w: 244,
    h: 244,
    door: { w: 244, h: 229 },
    max_payload_kg: 4500,
    sources: US_BOX_TRUCK_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_20ft_box_truck: {
    id: "us_20ft_box_truck",
    type: "truck",
    name: "20 ft box truck",
    region: "us",
    l: 610,
    w: 244,
    h: 229,
    door: { w: 244, h: 213 },
    max_payload_kg: 3500,
    sources: US_BOX_TRUCK_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_16ft_box_truck: {
    id: "us_16ft_box_truck",
    type: "truck",
    name: "16 ft box truck",
    region: "us",
    l: 488,
    w: 244,
    h: 229,
    door: { w: 244, h: 213 },
    max_payload_kg: 1800,
    sources: US_BOX_TRUCK_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_high_roof_cargo_van: {
    id: "us_high_roof_cargo_van",
    type: "truck",
    name: "High-roof cargo van",
    region: "us",
    l: 453,
    w: 178,
    h: 208,
    door: { w: 165, h: 191 },
    max_payload_kg: 1800,
    sources: US_CARGO_VAN_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eu_13_6m_curtainsider: {
    id: "eu_13_6m_curtainsider",
    type: "truck",
    name: "EU 13.6 m curtainsider",
    region: "eu",
    l: 1360,
    w: 248,
    h: 270,
    door: { w: 248, h: 265 },
    max_payload_kg: 24000,
    sources: EU_TRAILER_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eu_13_6m_mega_trailer: {
    id: "eu_13_6m_mega_trailer",
    type: "truck",
    name: "EU 13.6 m mega trailer",
    region: "eu",
    l: 1360,
    w: 248,
    h: 300,
    door: { w: 248, h: 295 },
    max_payload_kg: 24000,
    sources: EU_MEGA_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eu_7_5t_rigid: {
    id: "eu_7_5t_rigid",
    type: "truck",
    name: "EU 7.5 t rigid truck",
    region: "eu",
    l: 620,
    w: 245,
    h: 245,
    door: { w: 245, h: 240 },
    max_payload_kg: 3000,
    sources: EU_RIGID_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eu_3_5t_van: {
    id: "eu_3_5t_van",
    type: "truck",
    name: "EU 3.5 t van",
    region: "eu",
    l: 440,
    w: 178,
    h: 195,
    door: { w: 155, h: 182 },
    max_payload_kg: 1300,
    sources: EU_SMALL_VAN_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
} as const satisfies Record<string, SpacePreset>;

export type TruckPresetId = keyof typeof TRUCK_PRESETS;

export const TRUCK_ORDER_US: TruckPresetId[] = [
  "us_53ft_dry_van",
  "us_48ft_dry_van",
  "us_26ft_box_truck",
  "us_20ft_box_truck",
  "us_16ft_box_truck",
  "us_high_roof_cargo_van",
];

export const TRUCK_ORDER_EU: TruckPresetId[] = [
  "eu_13_6m_curtainsider",
  "eu_13_6m_mega_trailer",
  "eu_7_5t_rigid",
  "eu_3_5t_van",
];

// ───────── Pallets ──────────────────────────────────────────────────────────
// EPAL + ISO 6780 define EUR-pallet geometry exactly.
const EUR_PALLET_SOURCES = [
  "https://www.epal-pallets.org/eu-en/load-carriers/epal-1",
  "https://www.iso.org/standard/62568.html", // ISO 6780:2003
] as const;

const EUR2_SOURCES = [
  "https://www.epal-pallets.org/eu-en/load-carriers/epal-2",
  "https://www.iso.org/standard/62568.html",
] as const;

const EUR6_SOURCES = [
  "https://www.epal-pallets.org/eu-en/load-carriers/epal-6",
  "https://www.iso.org/standard/62568.html",
] as const;

const US_PALLET_SOURCES = [
  "https://www.mhi.org/downloads/learning/plipmh/standards-for-pallets.pdf",
  "https://www.iso.org/standard/62568.html",
] as const;

// Deck heights and dynamic payloads per EPAL product sheets; US per GMA spec
// via MHI. Loads here are *dynamic* (safe moving load), not static capacity.
export const PALLET_PRESETS = {
  eur1: {
    id: "eur1",
    type: "pallet",
    name: "EUR 1 (1200 × 800 mm)",
    region: "eu",
    l: 120,
    w: 80,
    h: 220, // default max total height; user can override
    deck_height_cm: 14.4,
    max_payload_kg: 1500,
    sources: EUR_PALLET_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eur2: {
    id: "eur2",
    type: "pallet",
    name: "EUR 2 (1200 × 1000 mm)",
    region: "eu",
    l: 120,
    w: 100,
    h: 220,
    deck_height_cm: 16.2,
    max_payload_kg: 1500,
    sources: EUR2_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  eur6: {
    id: "eur6",
    type: "pallet",
    name: "EUR 6 (800 × 600 mm)",
    region: "eu",
    l: 80,
    w: 60,
    h: 180,
    deck_height_cm: 14.4,
    max_payload_kg: 500,
    sources: EUR6_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
  us_48x40: {
    id: "us_48x40",
    type: "pallet",
    name: "US 48 × 40 in",
    region: "us",
    l: 121.92, // 48 in exact
    w: 101.6, // 40 in exact
    h: 218.44, // 86 in default max total (common US warehouse clear height)
    deck_height_cm: 13.97, // 5.5 in
    max_payload_kg: 1400,
    sources: US_PALLET_SOURCES,
    checked: CHECKED,
    note: NOTE,
  },
} as const satisfies Record<string, SpacePreset>;

export type PalletPresetId = keyof typeof PALLET_PRESETS;

export const PALLET_ORDER: PalletPresetId[] = [
  "eur1",
  "eur2",
  "eur6",
  "us_48x40",
];

// ───────── Lookup helpers ────────────────────────────────────────────────────

export const ALL_PRESETS: Record<string, SpacePreset> = {
  ...CONTAINER_PRESETS,
  ...TRUCK_PRESETS,
  ...PALLET_PRESETS,
};

export function presetById(id: string): SpacePreset | undefined {
  return ALL_PRESETS[id];
}
