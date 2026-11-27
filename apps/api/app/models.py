from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ContainerType = Literal[
    "20ft_standard",
    "40ft_standard",
    "40ft_hc",
    "40ft_reefer",
    "40ft_open_top",
]


class Item(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=120)
    l: float = Field(..., gt=0, lt=10000)
    w: float = Field(..., gt=0, lt=10000)
    h: float = Field(..., gt=0, lt=10000)
    qty: int = Field(..., gt=0, le=100000)


class ContainerInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    type: ContainerType


class PackRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    # max_length=50 is the SKU cap (distinct box types).
    # Each Item.qty can be up to 100 000; Phase A UI sends exactly one Item.
    items: list[Item] = Field(..., min_length=1, max_length=50)
    container: ContainerInput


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
    # Phase A: 0 (no rotation) or 90 (vertical-axis swap).
    rotation: Literal[0, 90] = 0


class PackResult(BaseModel):
    fitted_count: int
    unfit_count: int
    utilization_pct: float
    container: Container
    placements: list[Placement]
