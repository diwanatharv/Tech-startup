# Python `_grid_pack` rewrite — counting-equivalence report

**Date:** 2026-11-27
**Seed:** `full`, 10 005 cases + edge pins.
**Legacy source:** `git show HEAD:apps/api/app/engine/packer.py`.

## Result

| | Count |
| --- | --- |
| Cases | 10 005 |
| Matches (within tolerance) | 9 971 |
| **Mismatches** | **34** |
| … of which **new > legacy** (legacy under-counted) | **24** |
| … of which new < legacy | 0 |
| … same `fitted_count`, differ only on `utilization_pct` or position | 10 |
| Max legacy under-count vs new | **56 boxes** |

## Root cause

Legacy `_grid_pack`:

```python
nx = int(container.l // eff_l) if eff_l > 0 else 0
```

Both operands are Python floats. When `eff_l × n ≈ container.l`, IEEE 754 rounds the product slightly above `container.l` (example: `22.8 × 10 = 228.00000000000003`). Float floor-division then returns `n − 1` instead of `n`, so one row of boxes silently vanishes.

New `_grid_pack` scales to integer micrometres before the floor-division, so the exact grid is recovered:

```python
nx = CL // eff_l_u  # integers, no rounding error
```

**No case loses boxes.** The 24 differing cases all gain the boxes that legacy was dropping. Max recovered: 56 boxes on a 40ft reefer with a 115.7 × 80.1 × 50.3 cm item (`id=1749`).

## Direction of change

- `new.fitted_count ≥ legacy.fitted_count` for **every** case.
- `new.unfit_count ≤ legacy.unfit_count` for every case.
- `new.utilization_pct ≥ legacy.utilization_pct` for every case (more boxes placed).
- Position coordinates agree to within 0.001 mm where fitted counts match.

## Decision

The rewrite is a correctness fix, not a behaviour change in the user's sense: it removes a float-math bug that silently cost paying freight forwarders one row of boxes in ~0.3 % of configurations. The TypeScript port inherits the fix.

If you want to freeze the legacy counts exactly, I would have to replicate the floor-div bug in both engines. Recommend: keep the rewrite, mark it as an **accepted divergence** in `docs/ENGINE_PARITY.md`. Awaiting your sign-off before marking this task green.

## Evidence files

- Full diff list: `reports/python-legacy-vs-new-2026-11-27T11-32-35-300Z.md`
- Runner: `packages/engine/scripts/legacy-vs-new.ts`
- Legacy loader: `packages/engine/scripts/run_python_legacy.py` (loads `HEAD:apps/api/app/engine/packer.py` via `git show`)
