# Packing engine

## Library
- `py3dbp==1.1.2` for Phase A.
- Wrapper lives in `apps/api/app/engine/packer.py`. Routes NEVER import py3dbp directly.
- OR-Tools migration later for weight + rotation + stacking constraints.

## Wrapper contract

```python
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    l: float   # length cm
    w: float   # width cm
    h: float   # height cm
    qty: int

class Container(BaseModel):
    l: float
    w: float
    h: float

class Placement(BaseModel):
    item_name: str
    x: float
    y: float
    z: float
    l: float
    w: float
    h: float
    rotation: int  # 0, 90, 180, 270 degrees around vertical axis

class PackResult(BaseModel):
    fitted_count: int
    unfit_count: int
    utilization_pct: float
    container: Container
    placements: list[Placement]

def pack(items: list[Item], container: Container) -> PackResult:
    """Pack items into container. Rectangular-only, volume-based fit."""
```

## Coordinate system
- Origin at container bottom-left-back corner.
- Positive X = length, Y = width, Z = height.
- Units: centimetres everywhere. No inch support in Phase A.

## Containers (preset internal dimensions, cm)
- `20ft_standard`: 589 × 234 × 239
- `40ft_standard`: 1203 × 234 × 239
- `40ft_hc`: 1203 × 234 × 269
- `40ft_reefer`: 1157 × 228 × 222  (smaller internal due to insulation; weight limit ignored Phase A)
- `40ft_open_top`: 1203 × 234 × 229  (capped height; overheight cargo Phase B)

## Benchmark targets (M1 Mac)
- 100 items: < 100 ms
- 500 items: < 2 s
- 5000 items: < 30 s

## Known limits (document in API docs)
- Rectangular items only. Cylinders / irregular shapes rejected.
- No weight constraints in Phase A.
- No fragility / stackability rules in Phase A.
- No multi-container: if items overflow, unfit_count > 0 — client decides next step.
