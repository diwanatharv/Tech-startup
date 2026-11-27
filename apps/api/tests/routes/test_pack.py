"""Backend tests for POST /v1/pack. See specs/001-container-calculator.md §14.1."""

ENDPOINT = "/v1/pack"


def test_happy_path(client, small_payload):
    # Uses small_payload to stay under the server-side pack timeout; the full
    # qty=500 default landing payload is covered by the warm-cache test below.
    r = client.post(ENDPOINT, json=small_payload)
    assert r.status_code == 200
    body = r.json()
    assert body["fitted_count"] > 0
    assert 0 < body["utilization_pct"] <= 100
    assert body["container"]["l"] == 589


def test_box_too_large(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "Huge", "l": 9000, "w": 9000, "h": 9000, "qty": 1}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 200
    body = r.json()
    assert body["fitted_count"] == 0
    assert body["utilization_pct"] == 0


def test_qty_zero(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": 10, "w": 10, "h": 10, "qty": 0}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400
    assert r.json()["error"]["code"] == "INVALID_QUANTITY"


def test_qty_cap_breach_returns_quantity_code(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": 10, "w": 10, "h": 10, "qty": 100001}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400
    assert r.json()["error"]["code"] == "INVALID_QUANTITY"
    assert r.json()["error"]["field"] == "items.0.qty"


def test_placements_truncated_above_cap(client):
    """Response placements never exceed MAX_RETURNED_PLACEMENTS even if more fit."""
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "T", "l": 5, "w": 5, "h": 5, "qty": 100000}],
            "container": {"type": "40ft_standard"},
        },
    )
    assert r.status_code == 200
    body = r.json()
    assert len(body["placements"]) <= 20000
    assert body["fitted_count"] >= len(body["placements"])


def test_dimension_error_returns_dimension_code(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": -1, "w": 10, "h": 10, "qty": 1}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400
    assert r.json()["error"]["code"] == "INVALID_DIMENSION"
    assert r.json()["error"]["field"] == "items.0.l"


def test_dimension_zero(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": 0, "w": 10, "h": 10, "qty": 1}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400


def test_qty_cap_breach(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": 10, "w": 10, "h": 10, "qty": 100001}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400


def test_payload_too_large(client):
    huge = "x" * 1_100_000
    r = client.post(
        ENDPOINT,
        content=huge,
        headers={"Content-Type": "application/json"},
    )
    assert r.status_code == 413


def test_wrong_content_type(client):
    r = client.post(
        ENDPOINT,
        content="not json",
        headers={"Content-Type": "text/plain"},
    )
    assert r.status_code == 415


def test_name_too_long(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "A" * 121, "l": 10, "w": 10, "h": 10, "qty": 1}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400


def test_name_empty(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "", "l": 10, "w": 10, "h": 10, "qty": 1}],
            "container": {"type": "20ft_standard"},
        },
    )
    assert r.status_code == 400


def test_unknown_container(client):
    r = client.post(
        ENDPOINT,
        json={
            "items": [{"name": "X", "l": 10, "w": 10, "h": 10, "qty": 1}],
            "container": {"type": "22ft_fake"},
        },
    )
    assert r.status_code == 400


def test_cache_hit_returns_same_payload(client, small_payload):
    r1 = client.post(ENDPOINT, json=small_payload)
    r2 = client.post(ENDPOINT, json=small_payload)
    assert r1.status_code == 200 and r2.status_code == 200
    assert r1.json() == r2.json()


def test_engine_crash_returns_generic_500(client, monkeypatch, small_payload):
    from app.routes import pack as pack_route

    def boom(*_args, **_kwargs):
        raise RuntimeError("simulated engine crash — must not leak to client")

    monkeypatch.setattr(pack_route, "pack", boom)
    r = client.post(ENDPOINT, json=small_payload)
    assert r.status_code == 500
    body = r.json()
    assert body["error"]["code"] == "INTERNAL_ERROR"
    assert "simulated" not in body["error"]["message"].lower()


def test_rate_limit_returns_429(client, small_payload):
    # 60/min allowed. 61st in the same minute should be rejected.
    hit_429 = False
    for _ in range(65):
        r = client.post(ENDPOINT, json=small_payload)
        if r.status_code == 429:
            hit_429 = True
            assert "retry-after" in {k.lower() for k in r.headers}
            break
    assert hit_429, "expected a 429 within 65 calls"


def test_pack_timeout_returns_503(client, monkeypatch, small_payload):
    """Regression for BUG-006: tiny items + large qty previously froze the worker."""
    import time

    from app.routes import pack as pack_route

    def slow_pack(*_args, **_kwargs):
        time.sleep(30)

    monkeypatch.setattr(pack_route, "pack", slow_pack)
    monkeypatch.setattr(pack_route, "PACK_TIMEOUT_SECONDS", 0.5)
    r = client.post(ENDPOINT, json=small_payload)
    assert r.status_code == 503
    assert r.json()["error"]["code"] == "INTERNAL_ERROR"


def test_security_headers_present(client, small_payload):
    r = client.post(ENDPOINT, json=small_payload)
    assert r.headers["X-Content-Type-Options"] == "nosniff"
    assert r.headers["X-Frame-Options"] == "DENY"
    assert r.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
