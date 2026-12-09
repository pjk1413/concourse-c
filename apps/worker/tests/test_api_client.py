from __future__ import annotations

import io
import json
import urllib.error
from typing import Any

import pytest

from concourse_worker.api_client import ApiClient, ApiClientError


class _Resp:
    def __init__(self, payload: dict[str, Any], status: int = 200) -> None:
        self.status = status
        self._payload = payload

    def read(self) -> bytes:
        return json.dumps(self._payload).encode()

    def __enter__(self) -> _Resp:
        return self

    def __exit__(self, *args: object) -> None:
        return None


def test_publish_sends_bearer_and_idempotency_key() -> None:
    seen: dict[str, Any] = {}

    def urlopen(req: Any, timeout: float | None = None) -> _Resp:
        seen["url"] = req.full_url
        seen["method"] = req.get_method()
        seen["auth"] = req.headers.get("Authorization")
        seen["idem"] = req.headers.get("Idempotency-key") or req.headers.get("Idempotency-Key")
        seen["body"] = json.loads(req.data.decode())
        seen["timeout"] = timeout
        assert timeout == 30.0
        return _Resp({"ok": True})

    client = ApiClient("http://api.test", "tok-1", urlopen=urlopen, sleeper=lambda _s: None)
    out = client.publish({"runId": "r-9", "revisions": [], "manifests": []}, "r-9")
    assert out == {"ok": True}
    assert seen["url"] == "http://api.test/internal/publish"
    assert seen["method"] == "POST"
    assert seen["auth"] == "Bearer tok-1"
    assert seen["idem"] == "r-9"
    assert seen["body"]["runId"] == "r-9"


def test_publish_retries_on_503_then_succeeds() -> None:
    attempts = {"n": 0}

    def urlopen(req: Any, timeout: float | None = None) -> _Resp:
        attempts["n"] += 1
        if attempts["n"] < 3:
            raise urllib.error.HTTPError(req.full_url, 503, "busy", hdrs=None, fp=io.BytesIO(b"busy"))
        return _Resp({"ok": True})

    sleeps: list[float] = []
    client = ApiClient("http://api.test", "tok", urlopen=urlopen, sleeper=sleeps.append, max_attempts=5)
    assert client.publish({"runId": "r"}, "r") == {"ok": True}
    assert attempts["n"] == 3
    assert sleeps == [0.25, 0.5]


def test_publish_requires_token() -> None:
    client = ApiClient("http://api.test", None, urlopen=lambda *_a, **_k: _Resp({}), sleeper=lambda _s: None)
    with pytest.raises(ApiClientError, match="CONCOURSE_PUBLISH_TOKEN"):
        client.publish({"runId": "r"}, "r")


def test_heartbeat_skipped_without_token() -> None:
    client = ApiClient("http://api.test", None, urlopen=lambda *_a, **_k: (_ for _ in ()).throw(AssertionError()))
    assert client.push_heartbeat({"runId": "r"}) is None
