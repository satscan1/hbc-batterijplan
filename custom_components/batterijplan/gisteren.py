"""Yesterday in the plan chart (no Home Assistant imports): per quarter what was chosen and what was measured.

Store: str(quarter start ts) -> [action HBC, action plan, price ct, kind, charge at the end of the quarter in kWh or None].
The actions are those of the last plan run for that quarter; with Live off they were only calculated. Kept for 50 hours.
"""
from __future__ import annotations

from datetime import datetime, timedelta, tzinfo

KEEP_S = 50 * 3600  # all of yesterday, also on the 25-hour day


def chosen(store: dict[str, list], point: list) -> None:
    """The first point of a plan run: [t, price, kind, action HBC, charge HBC, action plan, ...]."""
    key = str(int(point[0]))
    old = store.get(key)
    store[key] = [point[3], point[5], point[1], point[2], old[4] if old else None]


def measured(store: dict[str, list], ts: int, level: float | None, now: float) -> None:
    """At the end of the quarter that started at ``ts``: the charge in the battery. Old quarters are dropped."""
    row = store.get(str(int(ts)))
    if row is not None and level is not None:
        row[4] = round(level, 2)
    for key in [k for k in store if int(k) < now - KEEP_S]:
        del store[key]


def points(store: dict[str, list], hist: dict[str, list], now: float, tz: tzinfo) -> list[list]:
    """Yesterday (local) as plan points: [t, price, kind, action HBC, 0, action plan, measured charge, measured solar kW, 0].
    Only quarters with both a choice and a measured charge: nothing is filled in."""
    day = (datetime.fromtimestamp(now, tz) - timedelta(days=1)).date()
    out = []
    for key in sorted(store, key=int):
        ts, row = int(key), store[key]
        if row[4] is None or datetime.fromtimestamp(ts, tz).date() != day:
            continue
        h = hist.get(key)
        sun = h[2] / 1000 if h and len(h) > 2 and h[2] is not None else 0.0
        out.append([ts, row[2], row[3], row[0], 0, row[1], row[4], round(sun, 2), 0])
    return out
