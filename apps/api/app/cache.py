from collections import OrderedDict
from hashlib import sha256
from typing import Any

from app.config import settings

ENGINE_VERSION = "py3dbp-1.1.2-v1"


class LRUCache:
    def __init__(self, max_entries: int = 500) -> None:
        self._store: OrderedDict[str, Any] = OrderedDict()
        self._max = max_entries

    @staticmethod
    def key_for(payload: bytes, engine_version: str) -> str:
        h = sha256()
        h.update(engine_version.encode())
        h.update(b"|")
        h.update(payload)
        return h.hexdigest()

    def get(self, key: str) -> Any | None:
        if key not in self._store:
            return None
        self._store.move_to_end(key)
        return self._store[key]

    def put(self, key: str, value: Any) -> None:
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = value
        if len(self._store) > self._max:
            self._store.popitem(last=False)

    def clear(self) -> None:
        self._store.clear()


response_cache = LRUCache(max_entries=settings.cache_max_entries)
