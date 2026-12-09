"""Allow-listed source fetch with robots.txt checks and compressed local archives."""

from __future__ import annotations

import gzip
import hashlib
import urllib.error
import urllib.request
import urllib.robotparser
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import TYPE_CHECKING, Any
from urllib.parse import urlparse

from .log import log

if TYPE_CHECKING:
    from .config import Config
    from .guards import HostRateLimiter

UrlOpen = Callable[..., Any]
RobotsLoader = Callable[[str, str], urllib.robotparser.RobotFileParser]


class FetchError(RuntimeError):
    pass


@dataclass(frozen=True)
class FetchedDocument:
    url: str
    host: str
    body: bytes
    content_type: str | None
    retrieved_at: str
    sha256: str
    archive_path: Path


class Fetcher:
    def __init__(
        self,
        config: Config,
        rate_limiter: HostRateLimiter,
        *,
        urlopen: UrlOpen | None = None,
        robots_loader: RobotsLoader | None = None,
        user_agent: str = "ConcourseWorker/0.1 (+https://concoursec.com)",
    ) -> None:
        self._allowed = {h.lower() for h in config.source_hosts}
        self._archive_dir = config.archive_dir
        self._retention_days = config.archive_retention_days
        self._rate = rate_limiter
        self._urlopen = urlopen or urllib.request.urlopen
        self._robots_loader = robots_loader or self._default_robots_loader
        self._user_agent = user_agent
        self._robots_cache: dict[str, urllib.robotparser.RobotFileParser] = {}
        self._archive_dir.mkdir(parents=True, exist_ok=True)

    def fetch(self, url: str) -> FetchedDocument:
        parsed = urlparse(url)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise FetchError(f"refusing URL with unsupported scheme or missing host: {url}")
        host = parsed.hostname
        if host is None:
            raise FetchError(f"refusing URL with missing host: {url}")
        host_key = host.lower()
        if host_key not in self._allowed:
            raise FetchError(f"host not on allow-list: {host_key} (url={url})")
        if not self._robots_allows(url, host_key, parsed.scheme):
            raise FetchError(f"robots.txt disallows fetch for {url}")

        self._rate.wait(host_key)
        req = urllib.request.Request(url, headers={"User-Agent": self._user_agent}, method="GET")  # noqa: S310
        try:
            with self._urlopen(req, timeout=30.0) as resp:  # noqa: S310
                body = resp.read()
                headers = getattr(resp, "headers", None)
                content_type = headers.get("Content-Type") if headers is not None else None
        except urllib.error.HTTPError as e:
            raise FetchError(f"GET {url} failed with HTTP {e.code}") from e
        except urllib.error.URLError as e:
            raise FetchError(f"GET {url} failed: {e}") from e

        retrieved_at = datetime.now(UTC).isoformat()
        digest = hashlib.sha256(body).hexdigest()
        archive_path = self._archive(host_key, digest, body)
        self.prune_archives()
        return FetchedDocument(
            url=url,
            host=host_key,
            body=body,
            content_type=content_type,
            retrieved_at=retrieved_at,
            sha256=digest,
            archive_path=archive_path,
        )

    def _robots_allows(self, url: str, host: str, scheme: str) -> bool:
        rp = self._robots_cache.get(host)
        if rp is None:
            try:
                rp = self._robots_loader(scheme, host)
            except Exception as e:  # noqa: BLE001 - fail closed if robots cannot be loaded
                log("warn", "robots.txt unavailable; refusing fetch", host=host, error=str(e))
                return False
            self._robots_cache[host] = rp
        return bool(rp.can_fetch(self._user_agent, url))

    def _default_robots_loader(self, scheme: str, host: str) -> urllib.robotparser.RobotFileParser:
        if scheme not in {"http", "https"}:
            raise FetchError(f"refusing robots.txt over {scheme}")
        robots_url = f"{scheme}://{host}/robots.txt"
        req = urllib.request.Request(robots_url, headers={"User-Agent": self._user_agent}, method="GET")  # noqa: S310
        try:
            with self._urlopen(req, timeout=15.0) as resp:  # noqa: S310
                raw = resp.read().decode("utf-8", errors="replace")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raw = ""
            else:
                raise
        rp = urllib.robotparser.RobotFileParser()
        rp.parse(raw.splitlines())
        return rp

    def _archive(self, host: str, digest: str, body: bytes) -> Path:
        day = datetime.now(UTC).strftime("%Y%m%d")
        folder = self._archive_dir / host / day
        folder.mkdir(parents=True, exist_ok=True)
        path = folder / f"{digest}.gz"
        if not path.exists():
            with gzip.open(path, "wb") as fh:
                fh.write(body)
        return path

    def prune_archives(self) -> int:
        cutoff = datetime.now(UTC) - timedelta(days=self._retention_days)
        removed = 0
        if not self._archive_dir.exists():
            return 0
        for path in self._archive_dir.rglob("*.gz"):
            try:
                mtime = datetime.fromtimestamp(path.stat().st_mtime, tz=UTC)
            except OSError:
                continue
            if mtime < cutoff:
                path.unlink(missing_ok=True)
                removed += 1
        return removed
