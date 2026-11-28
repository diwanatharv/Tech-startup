# Engine parity — Python ⟷ TypeScript

**Status:** ✅ Both engines produce bit-identical results for the single-SKU
grid pack across 20 020 seeded cases + every targeted edge case + every QA
Section A fixture.

## What has parity

| Scope | Python (`apps/api/app/engine/packer.py`) | TypeScript (`packages/engine/src/index.ts`) |
| --- | --- | --- |
| Single-SKU grid pack | `_grid_pack` | `pack(items, container)` |
| Multi-SKU fallback | `_py3dbp_pack` (via `py3dbp==1.1.2`) | **Not ported.** The Phase A UI only sends one SKU, so this path is reached only by future API callers. |

## Accuracy rules (locked)

1. Python is the reference engine. The TS engine mirrors its output.
2. All geometry runs in integer **micrometres** (1 cm = 10 000 µm; 1 in = 25 400 µm, exact). Inch values round-trip bit-for-bit — 23.62 in = 600 148 µm, not 599 948 like the previous 0.01 mm unit. No float comparison drives a packing decision. Container and unit volumes are held as `BigInt` in TypeScript (they exceed `Number.MAX_SAFE_INTEGER`).
3. **`utilization_pct` is display-only.** Both engines compute the same explicit integer rule: `round_half_up((used_u × 10 000 + container_u/2) / container_u) ÷ 100`, where division is integer. No float arithmetic drives this value. (Change from previous "banker's round via float64" mirror — see commit history.)
4. Rotation enumeration — see "Known limits" below.
5. Placement emission order: `iz` → `iy` → `ix`, each ascending from 0. The placements array is truncated at `MAX_RETURNED_PLACEMENTS = 20 000`; `fitted_count` still reports the true number packed.

## Known limits (no change planned)

- **Only 2 rotations.** The grid pack tries rotation 0 (item's L along the container's long axis) and rotation 90 (item's W along the long axis). A six-orientation packer (also permuting with the vertical axis) can fit more in some configurations, especially when "this side up" is **off**. We do not currently vary the vertical dimension. This is documented in both `apps/api/app/engine/packer.py` and `packages/engine/src/index.ts` and in the QA Section A xfail list. Phase B will add the full 6-orientation search behind a `allow_axis_rotation` flag.

## How to check

```sh
pnpm test:parity                 # 10 000 seeded cases, exits non-zero on any diff
pnpm --filter @loadplot/engine run parity 2500 my-seed    # custom count + seed
pnpm test                        # includes engine vitest + Python pytest + web vitest
```

The runner emits a dated report under `reports/engine-parity-<timestamp>.md`
that lists the first 50 diffs (fields, payload, both results). CI fails if
any diff is reported.

## Latest run

- seed `full` — 10 005 cases — 10 005 matches, 0 mismatches
- seeds `alpha`, `beta`, `gamma`, `delta` — 2 505 cases each — 0 mismatches
- total: 20 025 cases, zero diff

## Switch plan

The TS engine is a reference port, not a swap-in yet. It stays shadow-only
until the parity harness has been green across many seeds over several days.
After that:

1. Flip `NEXT_PUBLIC_USE_LOCAL_ENGINE=1` in `apps/web/.env.local`.
2. Calculator hits the in-browser Web Worker instead of the API for single-SKU payloads.
3. API keeps serving multi-SKU and remote callers.
4. The Python engine stays as the canonical reference; CI parity gate prevents divergence.

## Accepted divergences from the original Python

**Python rewrite (integer µm) vs pre-refactor Python.**
In 24 of 10 005 seeded cases the new Python fits **more** boxes than the pre-refactor Python did — up to 56 more on a 40 ft reefer. Root cause: the old `int(container.l // eff_l)` used float division, so `22.8 × 10 = 228.000000000000003` made the floor-div return 9 instead of 10 and silently lost a row. The new integer-µm grid recovers that row.

- Direction: `new.fitted_count ≥ legacy.fitted_count` for every case. Never fewer.
- Position coordinates agree within 0.001 mm where the fit matches.
- **Accepted** (owner sign-off 2026-11-27): this is a correctness fix, not a behaviour change in the user-facing sense. Documented so no one is surprised by a 0.3 % uplift on production counts after the rewrite ships.

Full comparison: `reports/python-legacy-vs-new-*.md`, summary: `reports/python-rewrite-summary.md`, runner: `packages/engine/scripts/legacy-vs-new.ts`.

## Known divergences (TS ⟷ new Python)

None. If one appears, record it here with the payload, both outputs, and the
chosen remediation (fix TS, fix Python, or document an accepted divergence
with a reason — accepted divergences are exceptional and need an approved
spec change).
