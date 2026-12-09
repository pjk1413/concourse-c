"""HTTPS client for the worker's restricted cloud endpoints. Never holds a database credential."""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from typing import Any
from urllib.parse import urljoin

from .log import log

UrlOpen = Callable[..., Any]


class ApiClientError(RuntimeError):
    pass


class ApiClient:
    def __init__(
        self,
        api_base: str,
        publish_token: str | None,
        *,
        urlopen: UrlOpen | None = None,
        sleeper: Callable[[float], None] | None = None,
        max_attempts: int = 5,
    ) -> None:
        self._base = api_base.rstrip("/") + "/"
        self._token = publish_token
        self._urlopen = urlopen or urllib.request.urlopen
        self._sleep = sleeper or time.sleep
        self._max_attempts = max(1, max_attempts)

    def publish(self, bundle: dict[str, Any], run_id: str) -> dict[str, Any]:
        """POST /internal/publish with Idempotency-Key = run id."""
        return self._request(
            "POST",
            "/internal/publish",
            body=bundle,
            idempotency_key=run_id,
            require_token=True,
        )

    def push_heartbeat(self, payload: dict[str, Any]) -> dict[str, Any] | None:
        """POST /internal/heartbeat after each job. Skips when no machine token is configured."""
        if not self._token:
            log("info", "heartbeat skipped; CONCOURSE_PUBLISH_TOKEN unset")
            return None
        return self._request("POST", "/internal/heartbeat", body=payload, require_token=True)

    def _request(
        self,
        method: str,
        path: str,
        *,
        body: dict[str, Any] | None = None,
        idempotency_key: str | None = None,
        require_token: bool = False,
    ) -> dict[str, Any]:
        if require_token and not self._token:
            raise ApiClientError("CONCOURSE_PUBLISH_TOKEN is required for this call")
        url = urljoin(self._base, path.lstrip("/"))
        data = None if body is None else json.dumps(body).encode("utf-8")
        headers = {"Accept": "application/json", "User-Agent": "concourse-worker/0.1"}
        if data is not None:
            headers["Content-Type"] = "application/json"
        if self._token:
            headers["Authorization"] = f"Bearer {self._token}"
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key

        last_error: Exception | None = None
        for attempt in range(1, self._max_attempts + 1):
            if not url.startswith(("http://", "https://")):
                raise ApiClientError(f"refusing non-http(s) URL: {url}")
            req = urllib.request.Request(url, data=data, headers=headers, method=method)  # noqa: S310
            try:
                with self._urlopen(req, timeout=30.0) as resp:  # noqa: S310
                    raw = resp.read()
                    if not raw:
                        return {}
                    parsed: Any = json.loads(raw.decode("utf-8"))
                    if not isinstance(parsed, dict):
                        raise ApiClientError(f"{method} {path} returned non-object JSON")
                    return parsed
            except urllib.error.HTTPError as e:
                last_error = e
                detail = e.read().decode("utf-8", errors="replace")[:500]
                if e.code in {408, 429} or e.code >= 500:
                    self._backoff(attempt)
                    continue
                raise ApiClientError(f"{method} {path} failed with HTTP {e.code}: {detail}") from e
            except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
                last_error = e
                self._backoff(attempt)
                continue
        raise ApiClientError(f"{method} {path} failed after {self._max_attempts} attempts: {last_error}")

    def _backoff(self, attempt: int) -> None:
        if attempt >= self._max_attempts:
            return
        delay = min(30.0, 0.25 * (2 ** (attempt - 1)))
        log("warn", "api retry backoff", attempt=attempt, delay_s=delay)
        self._sleep(delay)
