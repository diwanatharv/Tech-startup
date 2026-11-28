"""Packing engine. Routes NEVER import py3dbp directly.

Phase A UI sends exactly one SKU per request, so the common path is a direct
grid fit (O(fit_count), deterministic, meets the <2 s / 500-items budget).
Multi-SKU requests (API-level, up to 50) fall back to py3dbp.
"""

from py3dbp import Bin, Packer
from py3dbp import Item as Py3Item

from app.models import Container, Item, PackResult, Placement

# Cap the placements array we return to the client so the response stays
# bounded (<= ~3 MB) and the 3D viewer is not asked to render a crowd it
# cannot draw smoothly. fitted_count still reflects the true number packed.
MAX_RETURNED_PLACEMENTS = 20000


def pack(
    items: list[Item],
    container: Container,
    max_weight_kg: float | None = None,
) -> PackResult:
    """Pack items into container.

    - Volume-based fit for every item.
    - If `max_weight_kg` is set AND every item carries a `weight`, the engine
      caps `fitted_count` so total weight stays within the limit.
    - Single-SKU takes the fast grid path; multi-SKU falls back to py3dbp.
    """
    if len(items) == 1:
        return _grid_pack(items[0], container, max_weight_kg)
    return _py3dbp_pack(items, container, max_weight_kg)


U_PER_CM = 10000  # micrometres per centimetre; 1 cm = 10 000 µm exactly
U_PER_INCH = 25400  # 1 in = 25 400 µm exactly (per NIST definition)


def _to_u(cm: float) -> int:
    """Scale cm → micrometres (int). All geometry runs in this unit."""
    return round(cm * U_PER_CM)


def _from_u(u: int) -> float:
    """Inverse of `_to_u`; round-trip stable to 4 decimal places of cm."""
    return u / U_PER_CM


def _round_half_up_2dp(numerator: int, denominator: int) -> float:
    """Round `numerator * 100 / denominator` to 2 dp using round-half-up.

    Both engines use the same explicit rule — integer arithmetic only — so
    the 2-dp display value is identical byte-for-byte across platforms.
    """
    # Compute floor((num * 100 * 100 + denom // 2) / denom) ÷ 100 — i.e.
    # round-half-up at the 0.01 digit.
    scaled = numerator * 10000  # 100 (for %) × 100 (for 2 dp)
    scaled_rounded = (scaled + denominator // 2) // denominator
    return scaled_rounded / 100


def _grid_pack(
    item: Item,
    container: Container,
    max_weight_kg: float | None = None,
) -> PackResult:
    """Uniform single-SKU grid pack.

    All geometry is in integer micrometres (1 cm = 10 000 µm; 1 in = 25 400 µm
    exactly). Fitted/placement counts and coordinates are computed exactly;
    the final cm values are emitted by dividing by 10 000. Keeps the TS port
    bit-identical with no float drift and lets inch values round-trip exactly.
    """
    CL, CW, CH = _to_u(container.l), _to_u(container.w), _to_u(container.h)
    IL, IW, IH = _to_u(item.l), _to_u(item.w), _to_u(item.h)
    container_volume_u = CL * CW * CH  # µm cubed

    def grid_for(eff_l_u: int, eff_w_u: int) -> tuple[int, int, int]:
        nx = CL // eff_l_u if eff_l_u > 0 else 0
        ny = CW // eff_w_u if eff_w_u > 0 else 0
        nz = CH // IH if IH > 0 else 0
        return nx, ny, nz

    cand = [
        (0, IL, IW, grid_for(IL, IW)),
        (90, IW, IL, grid_for(IW, IL)),
    ]
    # Stable sort — rotation 0 wins on capacity ties.
    cand.sort(key=lambda c: c[3][0] * c[3][1] * c[3][2], reverse=True)
    rotation, eff_l_u, eff_w_u, (nx, ny, nz) = cand[0]

    capacity = nx * ny * nz
    fitted_count = min(item.qty, capacity)
    # Weight cap: if both a per-unit weight and a payload limit exist, clamp
    # fitted_count to what fits under the limit. Truncate down (never over).
    if max_weight_kg is not None and item.weight is not None and item.weight > 0:
        weight_cap = int(max_weight_kg // item.weight)
        fitted_count = min(fitted_count, weight_cap)

    placements: list[Placement] = []
    remaining = fitted_count
    emit_cap = min(fitted_count, MAX_RETURNED_PLACEMENTS)
    for iz in range(nz):
        if remaining == 0:
            break
        for iy in range(ny):
            if remaining == 0:
                break
            for ix in range(nx):
                if remaining == 0:
                    break
                if len(placements) < emit_cap:
                    placements.append(
                        Placement(
                            item_name=item.name,
                            x=_from_u(ix * eff_l_u),
                            y=_from_u(iy * eff_w_u),
                            z=_from_u(iz * IH),
                            l=_from_u(eff_l_u),
                            w=_from_u(eff_w_u),
                            h=_from_u(IH),
                            rotation=rotation,  # type: ignore[arg-type]
                        )
                    )
                remaining -= 1

    # Display-only: `utilization_pct` is used by the UI, not by packing
    # decisions. Compute `used * 100 / container` as an exact integer scaled
    # by 10 000 (so 2 dp is preserved), then round half up.
    unit_volume_u = IL * IW * IH
    used_volume_u = fitted_count * unit_volume_u
    utilization = (
        _round_half_up_2dp(used_volume_u, container_volume_u)
        if container_volume_u > 0
        else 0.0
    )

    return PackResult(
        fitted_count=fitted_count,
        unfit_count=item.qty - fitted_count,
        utilization_pct=utilization,
        container=container,
        placements=placements,
    )


def _py3dbp_pack(
    items: list[Item],
    container: Container,
    max_weight_kg: float | None = None,
) -> PackResult:
    """Multi-SKU fallback. Slower; limited to API-level 50-SKU requests."""
    packer = Packer()
    bin_ = Bin(
        name="container",
        width=container.l,
        height=container.w,
        depth=container.h,
        max_weight=(max_weight_kg if max_weight_kg is not None else 1_000_000_000),
    )
    packer.add_bin(bin_)

    for item in items:
        for i in range(item.qty):
            packer.add_item(
                Py3Item(
                    name=f"{item.name}|{i}",
                    width=item.l,
                    height=item.w,
                    depth=item.h,
                    weight=(item.weight if item.weight is not None else 1),
                )
            )

    packer.pack(bigger_first=True, distribute_items=False, number_of_decimals=1)

    placements: list[Placement] = []
    used_volume = 0.0
    container_volume = container.l * container.w * container.h

    for fitted in bin_.items:
        src_name = fitted.name.split("|", 1)[0]
        x, y, z = (float(v) for v in fitted.position)
        eff_w, eff_h, eff_d = (float(v) for v in fitted.get_dimension())
        placements.append(
            Placement(
                item_name=src_name,
                x=x,
                y=y,
                z=z,
                l=eff_w,
                w=eff_h,
                h=eff_d,
                rotation=90 if getattr(fitted, "rotation_type", 0) != 0 else 0,
            )
        )
        used_volume += eff_w * eff_h * eff_d

    fitted_count = len(placements)
    unfit = sum(i.qty for i in items) - fitted_count
    utilization = (
        round((used_volume / container_volume) * 100, 2) if container_volume > 0 else 0.0
    )

    return PackResult(
        fitted_count=fitted_count,
        unfit_count=unfit,
        utilization_pct=utilization,
        container=container,
        placements=placements,
    )
