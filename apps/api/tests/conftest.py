import pytest
from fastapi.testclient import TestClient

from app.cache import response_cache
from app.main import create_app


@pytest.fixture(autouse=True)
def _clear_cache():
    response_cache.clear()
    yield
    response_cache.clear()


@pytest.fixture
def client() -> TestClient:
    app = create_app()
    # Reset limiter state between tests.
    app.state.limiter.reset()
    return TestClient(app)


@pytest.fixture
def small_payload() -> dict:
    return {
        "items": [{"name": "Box A", "l": 40, "w": 30, "h": 25, "qty": 10}],
        "container": {"type": "20ft_standard"},
    }


@pytest.fixture
def preset_500_payload() -> dict:
    return {
        "items": [{"name": "Box A", "l": 40, "w": 30, "h": 25, "qty": 500}],
        "container": {"type": "20ft_standard"},
    }
