from __future__ import annotations

import gzip
import json
from pathlib import Path
from typing import Any
from urllib import robotparser

import pytest

from concourse_worker.config import load_config
from concourse_worker.fetch import Fetcher, FetchError
from concourse_worker.guards import HostRateLimiter


class _Resp:
    def __init__(self, body: bytes, content_type: str = "text/plain") -> None:
        self._body = body
        self.headers = {"Content-Type": content_type}

    def read(self) -> bytes:
        return self._body

    def __enter__(self) -> _Resp:
        return self

    def __exit__(self, *args: object) -> None:
        return None


def _allow_all(_scheme: str, _host: str) -> robotparser.RobotFileParser:
    rp = robotparser.RobotFileParser()
    rp.parse(["User-agent: *", "Allow: /"])
    return rp


def test_fetch_refuses_host_not_on_allow_list(tmp_path: Path) -> None:
    cfg = load_config(
        {
            "CONCOURSE_DATA_DIR": str(tmp_path),
            "CONCOURSE_SOURCE_HOSTS": "allowed.example",
        }
    )
    fetcher = Fetcher(cfg, HostRateLimiter(60, sleeper=lambda _s: None), robots_loader=_allow_all)
    with pytest.raises(FetchError, match="host not on allow-list: evil.example"):
        fetcher.fetch("https://evil.example/page")


def test_fetch_archives_compressed_body(tmp_path: Path) -> None:
    cfg = load_config(
        {
            "CONCOURSE_DATA_DIR": str(tmp_path),
            "CONCOURSE_SOURCE_HOSTS": "allowed.example",
        }
    )
    body = b"hello research"

    def urlopen(req: Any, timeout: float | None = None) -> _Resp:
        assert "allowed.example" in req.full_url
        return _Resp(body)

    fetcher = Fetcher(
        cfg,
        HostRateLimiter(60, sleeper=lambda _s: None),
        urlopen=urlopen,
        robots_loader=_allow_all,
    )
    doc = fetcher.fetch("https://allowed.example/guide")
    assert doc.body == body
    assert doc.host == "allowed.example"
    assert doc.archive_path.exists()
    with gzip.open(doc.archive_path, "rb") as fh:
        assert fh.read() == body


def test_fetch_respects_robots_disallow(tmp_path: Path) -> None:
    cfg = load_config(
        {
            "CONCOURSE_DATA_DIR": str(tmp_path),
            "CONCOURSE_SOURCE_HOSTS": "allowed.example",
        }
    )

    def deny(_scheme: str, _host: str) -> robotparser.RobotFileParser:
        rp = robotparser.RobotFileParser()
        rp.parse(["User-agent: *", "Disallow: /"])
        return rp

    fetcher = Fetcher(cfg, HostRateLimiter(60, sleeper=lambda _s: None), robots_loader=deny)
    with pytest.raises(FetchError, match="robots.txt disallows"):
        fetcher.fetch("https://allowed.example/secret")


def test_fetch_json_fixture_shape_stable(tmp_path: Path) -> None:
    """Keep a tiny recorded-fixture style assert so research (011) can extend without live network."""
    fixture = {"title": "Pilot destination", "facts": ["riverfront"]}
    cfg = load_config({"CONCOURSE_DATA_DIR": str(tmp_path), "CONCOURSE_SOURCE_HOSTS": "cdn.example"})
    payload = json.dumps(fixture).encode()

    def urlopen(req: Any, timeout: float | None = None) -> _Resp:
        return _Resp(payload, "application/json")

    doc = Fetcher(
        cfg,
        HostRateLimiter(60, sleeper=lambda _s: None),
        urlopen=urlopen,
        robots_loader=_allow_all,
    ).fetch("https://cdn.example/stl.json")
    assert json.loads(doc.body.decode()) == fixture
