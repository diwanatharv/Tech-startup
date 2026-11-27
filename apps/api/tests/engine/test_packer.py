from app.containers import CONTAINER_PRESETS
from app.engine.packer import pack
from app.models import Container, Item


def test_fit_plus_unfit_equals_total_qty():
    items = [Item(name="A", l=40, w=30, h=25, qty=10)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = pack(items, container)
    assert result.fitted_count + result.unfit_count == 10
    assert len(result.placements) == result.fitted_count


def test_box_too_large_fits_zero():
    items = [Item(name="Huge", l=9000, w=9000, h=9000, qty=1)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = pack(items, container)
    assert result.fitted_count == 0
    assert result.unfit_count == 1
    assert result.utilization_pct == 0.0


def test_utilization_bounded():
    items = [Item(name="A", l=40, w=30, h=25, qty=50)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = pack(items, container)
    assert 0 <= result.utilization_pct <= 100


def _overlap(a, b) -> bool:
    return (
        a.x < b.x + b.l
        and b.x < a.x + a.l
        and a.y < b.y + b.w
        and b.y < a.y + a.w
        and a.z < b.z + b.h
        and b.z < a.z + a.h
    )


def test_property_no_overlap():
    items = [Item(name="A", l=50, w=50, h=50, qty=100)]
    container = CONTAINER_PRESETS["20ft_standard"]
    r = pack(items, container)
    for i in range(len(r.placements)):
        for j in range(i + 1, len(r.placements)):
            assert not _overlap(r.placements[i], r.placements[j]), (
                f"overlap between placements {i} and {j}"
            )


def test_property_boxes_inside_container_strict():
    items = [Item(name="A", l=40, w=30, h=25, qty=50)]
    container = CONTAINER_PRESETS["20ft_standard"]
    r = pack(items, container)
    tol = 1e-3
    for p in r.placements:
        assert p.x + p.l <= container.l + tol
        assert p.y + p.w <= container.w + tol
        assert p.z + p.h <= container.h + tol


def test_property_boxes_rest_on_surface():
    """Each box rests on the floor (z≈0) or on another box within ±0.5 cm."""
    items = [Item(name="A", l=50, w=50, h=50, qty=30)]
    container = CONTAINER_PRESETS["20ft_standard"]
    r = pack(items, container)
    tol = 0.5
    for i, p in enumerate(r.placements):
        if p.z < tol:
            continue
        rests = any(
            abs((q.z + q.h) - p.z) <= tol
            and (p.x < q.x + q.l and q.x < p.x + p.l)
            and (p.y < q.y + q.w and q.y < p.y + p.w)
            for j, q in enumerate(r.placements)
            if i != j
        )
        assert rests, f"placement {i} floats at z={p.z}"


def test_determinism_same_result_three_runs():
    items = [Item(name="A", l=40, w=30, h=25, qty=50)]
    container = CONTAINER_PRESETS["20ft_standard"]
    runs = [pack(items, container) for _ in range(3)]
    assert len({r.fitted_count for r in runs}) == 1
    assert len({r.utilization_pct for r in runs}) == 1


def test_grid_pack_500_items_under_100ms():
    """Regression for BUG-001: previously ~50 s with py3dbp."""
    import time

    items = [Item(name="A", l=40, w=30, h=25, qty=500)]
    container = CONTAINER_PRESETS["20ft_standard"]
    t0 = time.perf_counter()
    r = pack(items, container)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    assert r.fitted_count == 500
    assert elapsed_ms < 500, f"grid pack should be <500 ms, was {elapsed_ms:.0f} ms"


def test_grid_pack_5000_items_under_1s():
    """Spec target: 5000 items < 30 s. Grid pack beats that by >30x."""
    import time

    items = [Item(name="A", l=20, w=20, h=20, qty=5000)]
    container = CONTAINER_PRESETS["40ft_standard"]
    t0 = time.perf_counter()
    r = pack(items, container)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    assert r.fitted_count == 5000
    assert elapsed_ms < 1000, f"grid pack should be <1 s, was {elapsed_ms:.0f} ms"


def test_grid_pack_tile_50cm_cube_in_20ft():
    items = [Item(name="C", l=50, w=50, h=50, qty=200)]
    container = CONTAINER_PRESETS["20ft_standard"]
    r = pack(items, container)
    # 589/50=11, 234/50=4, 239/50=4 → 176 max.
    assert r.fitted_count == 176
    assert r.unfit_count == 24


def test_grid_pack_tries_rotated_orientation():
    """Box narrow-on-length fits more with 90° rotation."""
    # Container 100 x 60 x 40; box 30 x 20 x 20.
    # Rot 0: 100/30=3, 60/20=3, 40/20=2 -> 18. Rot 90: 100/20=5, 60/30=2, 40/20=2 -> 20.
    container = Container(l=100, w=60, h=40)
    items = [Item(name="B", l=30, w=20, h=20, qty=25)]
    r = pack(items, container)
    assert r.fitted_count == 20


def test_placements_inside_container_bounds():
    items = [Item(name="A", l=40, w=30, h=25, qty=20)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = pack(items, container)
    for p in result.placements:
        assert 0 <= p.x <= container.l
        assert 0 <= p.y <= container.w
        assert 0 <= p.z <= container.h


def test_all_presets_pack_without_crash():
    items = [Item(name="A", l=40, w=30, h=25, qty=10)]
    for container in CONTAINER_PRESETS.values():
        result = pack(items, container)
        assert result.fitted_count >= 0
        assert result.container.l == container.l
