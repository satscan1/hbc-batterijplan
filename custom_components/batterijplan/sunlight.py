"""Sunrise and sunset of a day for a place (no Home Assistant imports): the NOAA solar equations, good to about a minute.

Used for the daytime bonus on the feed-in price (``prices.prices_at``, setting "Overdag = zonsopkomst tot zonsondergang"): Batterijplan works out the times itself from the place of
Home Assistant, so every day of the plan has its own times (``sun.sun`` only knows the next sunrise and sunset). Without a place, or where the sun does not rise or set
(polar day or night), the answer is ``None`` and the caller uses the fixed hours.
"""
from __future__ import annotations

import math
from datetime import date, datetime, timezone
from functools import lru_cache

try:  # package import (Home Assistant) or flat import (offline tests)
    from . import tijd
except ImportError:  # pragma: no cover
    import tijd  # type: ignore[no-redef]

ZENITH = 90.833  # degrees: the upper edge of the sun at the horizon, with refraction


@lru_cache(maxsize=1024)
def day_times(d: date, lat: float | None, lon: float | None, tz: str) -> tuple[int, int] | None:
    """(sunrise, sunset) as timestamps for local date ``d`` at latitude ``lat`` and longitude ``lon`` (degrees, east positive), or None."""
    if lat is None or lon is None:
        return None
    n = d.timetuple().tm_yday
    g = 2 * math.pi / 365 * (n - 1 + 0.5)  # fractional year at noon (radians)
    eqtime = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    decl = 0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g) + 0.000907 * math.sin(2 * g) - 0.002697 * math.cos(3 * g) + 0.00148 * math.sin(3 * g)
    la = math.radians(lat)
    c = (math.cos(math.radians(ZENITH)) - math.sin(la) * math.sin(decl)) / (math.cos(la) * math.cos(decl))
    if c < -1 or c > 1:
        return None  # the sun does not rise or does not set
    ha = math.degrees(math.acos(c))
    base = datetime(d.year, d.month, d.day, tzinfo=timezone.utc).timestamp()
    rise = base + (720 - 4 * (lon + ha) - eqtime) * 60  # UTC minutes of the day
    sett = base + (720 - 4 * (lon - ha) - eqtime) * 60
    return int(rise), int(sett)


def is_day(ts: float, lat: float | None, lon: float | None, tz: str) -> bool | None:
    """True between sunrise and sunset of the local date of ``ts``; None when the times are not known."""
    t = day_times(datetime.fromtimestamp(ts, tijd.zone(tz)).date(), lat, lon, tz)
    return None if t is None else t[0] <= ts < t[1]
