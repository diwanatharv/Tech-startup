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


def pack(items: list[Item], container: Container) -> PackResult:
    """Pack items into container. Volume-based fit; no weight constraints in Phase A."""
    if len(items) == 1:
        return _grid_pack(items[0], container)
    return _py3dbp_pack(items, container)


def _grid_pack(item: Item, container: Container) -> PackResult:
    """Uniform single-SKU grid pack.

    Tries two horizontal orientations (rotation 0 and 90 around the vertical
    axis) and keeps the one that fits more units. Vertical stacking only —
    sufficient for Phase A (no rotation around horizontal axes).
    """
    container_volume = container.l * container.w * container.h

    def grid_for(eff_l: float, eff_w: float) -> tuple[int, int, int]:
        nx = int(container.l // eff_l) if eff_l > 0 else 0
        ny = int(container.w // eff_w) if eff_w > 0 else 0
        nz = int(container.h // item.h) if item.h > 0 else 0
        return nx, ny, nz

    cand = [
        (0, item.l, item.w, grid_for(item.l, item.w)),
        (90, item.w, item.l, grid_for(item.w, item.l)),
    ]
    cand.sort(key=lambda c: c[3][0] * c[3][1] * c[3][2], reverse=True)
    rotation, eff_l, eff_w, (nx, ny, nz) = cand[0]

    capacity = nx * ny * nz
    fitted_count = min(item.qty, capacity)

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
                            x=ix * eff_l,
                            y=iy * eff_w,
                            z=iz * item.h,
                            l=eff_l,
                            w=eff_w,
                            h=item.h,
                            rotation=rotation,  # type: ignore[arg-type]
                        )
                    )
                remaining -= 1

    used_volume = fitted_count * item.l * item.w * item.h
    utilization = (
        round((used_volume / container_volume) * 100, 2) if container_volume > 0 else 0.0
    )

    return PackResult(
        fitted_count=fitted_count,
        unfit_count=item.qty - fitted_count,
        utilization_pct=utilization,
        container=container,
        placements=placements,
    )


def _py3dbp_pack(items: list[Item], container: Container) -> PackResult:
    """Multi-SKU fallback. Slower; limited to API-level 50-SKU requests."""
    packer = Packer()
    bin_ = Bin(
        name="container",
        width=container.l,
        height=container.w,
        depth=container.h,
        max_weight=1_000_000_000,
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
                    weight=1,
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
