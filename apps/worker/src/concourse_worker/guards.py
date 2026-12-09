"""Daily cost cap, bounded concurrency and per-host rate limits for worker jobs."""

from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .config import Config
    from .store import Store


class CostCapExceeded(RuntimeError):
    """Raised when a proposed spend would push today's total past the configured cap."""


class CostGuard:
    def __init__(self, store: Store, daily_cap_usd: float) -> None:
        self._store = store
        self._cap = daily_cap_usd

    def spent_today(self) -> float:
        return self._store.spend_today_usd()

    def remaining(self) -> float:
        return max(0.0, self._cap - self.spent_today())

    def charge(self, amount_usd: float, note: str = "") -> None:
        if amount_usd < 0:
            raise ValueError("charge amount must be non-negative")
        current = self.spent_today()
        if current + amount_usd > self._cap + 1e-9:
            raise CostCapExceeded(
                f"daily cost cap ${self._cap:.2f} exceeded: "
                f"spent ${current:.4f}, refused ${amount_usd:.4f} ({note or 'charge'})"
            )
        self._store.record_spend(amount_usd, note=note)


class ConcurrencyGuard:
    """Process-local bound on how many guarded sections may run at once."""

    def __init__(self, limit: int) -> None:
        if limit < 1:
            raise ValueError("concurrency limit must be >= 1")
        self._sem = threading.Semaphore(limit)

    @contextmanager
    def slot(self) -> Iterator[None]:
        if not self._sem.acquire(blocking=True):
            raise RuntimeError("failed to acquire concurrency slot")
        try:
            yield
        finally:
            self._sem.release()


class HostRateLimiter:
    """Sliding-window per-host rate limit (requests per minute)."""

    def __init__(
        self,
        per_host_rate_per_minute: float,
        *,
        clock: Callable[[], float] | None = None,
        sleeper: Callable[[float], None] | None = None,
    ) -> None:
        if per_host_rate_per_minute <= 0:
            raise ValueError("per-host rate must be > 0")
        self._rate = per_host_rate_per_minute
        self._window = 60.0
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()
        self._clock = clock or time.monotonic
        self._sleep = sleeper or time.sleep

    def wait(self, host: str) -> None:
        key = host.lower()
        while True:
            delay = 0.0
            with self._lock:
                now = self._clock()
                q = self._hits[key]
                cutoff = now - self._window
                while q and q[0] <= cutoff:
                    q.popleft()
                if len(q) >= self._rate:
                    delay = max(0.0, (q[0] + self._window) - now)
                else:
                    q.append(now)
                    return
            if delay > 0:
                self._sleep(delay)


def guards_from_config(config: Config, store: Store) -> tuple[CostGuard, ConcurrencyGuard, HostRateLimiter]:
    return (
        CostGuard(store, config.daily_cost_cap_usd),
        ConcurrencyGuard(config.max_concurrency),
        HostRateLimiter(config.per_host_rate_per_minute),
    )
