"""Engine benchmarks. Run with: pytest tests/benchmarks/ --benchmark-only

Targets (M1 Mac, see .claude/rules/packing-engine.md):
- 100 items  < 100 ms
- 500 items  < 2 s
- 5000 items < 30 s
"""

import pytest

from app.containers import CONTAINER_PRESETS
from app.engine.packer import pack
from app.models import Item


@pytest.mark.benchmark
def test_bench_100_items(benchmark):
    items = [Item(name="A", l=40, w=30, h=25, qty=100)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = benchmark(pack, items, container)
    assert result.fitted_count > 0


@pytest.mark.benchmark
def test_bench_500_items(benchmark):
    items = [Item(name="A", l=40, w=30, h=25, qty=500)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = benchmark(pack, items, container)
    assert result.fitted_count > 0


@pytest.mark.benchmark
def test_bench_5000_items(benchmark):
    items = [Item(name="A", l=40, w=30, h=25, qty=5000)]
    container = CONTAINER_PRESETS["20ft_standard"]
    result = benchmark.pedantic(pack, args=(items, container), rounds=1, iterations=1)
    assert result.fitted_count > 0
