"""Fill gaps in the drawn history after a restart from the history of Home Assistant (no Home Assistant imports).

Taken over from Batterijplan Pro. Only what the recorder has: a value that cannot be found stays empty. The result is only used
to draw the chart: nothing is settled, valued or learned from it.
A series is a list of ``(timestamp, watt)`` sorted by time, the value held from its moment until the next one.
"""
from __future__ import annotations

from bisect import bisect_right
from typing import Any

QUARTER = 900
MAX_AGE_S = 6 * 3600  # a held value older than this is no value (the sensor was away)


def gemiddeld(serie: list[tuple[float, float]], t0: float, t1: float) -> float | None:
    """The mean over ``t0`` to ``t1``, weighted by time; None when nothing is known in that time."""
    if not serie or t1 <= t0:
        return None
    tijden = [x[0] for x in serie]
    som = secs = 0.0
    t = t0
    i = bisect_right(tijden, t0) - 1
    while t < t1:
        nxt = tijden[i + 1] if i + 1 < len(tijden) else t1
        eind = min(max(nxt, t), t1)
        w = serie[i][1] if i >= 0 and t - serie[i][0] <= MAX_AGE_S else None
        if w is not None and eind > t:
            som += w * (eind - t)
            secs += eind - t
        t = eind if eind > t else t1
        i += 1
    return som / secs if secs > 0 else None


def reeks(states: list[Any]) -> list[tuple[float, float]]:
    """From the states of the recorder (``state``, ``last_updated``, ``attributes``) to a series in W (kW times 1000); unknown values are left out."""
    out: list[tuple[float, float]] = []
    for s in states or []:
        try:
            v = float(s.state)
        except (TypeError, ValueError):
            continue
        if v != v or v in (float("inf"), float("-inf")):
            continue
        unit = str((getattr(s, "attributes", None) or {}).get("unit_of_measurement") or "").lower()
        out.append((float(s.last_updated.timestamp()), v * 1000.0 if unit == "kw" else v))
    return sorted(out)


def zon_kwartieren(serie: list[tuple[float, float]], t0: float, t1: float, bestaand: set[int]) -> dict[int, float]:
    """{quarter start: mean solar kW} for every whole quarter between ``t0`` and ``t1`` that is not in ``bestaand``."""
    out: dict[int, float] = {}
    t = int(t0 // QUARTER) * QUARTER
    while t + QUARTER <= t1:
        if t not in bestaand:
            z = gemiddeld(serie, t, t + QUARTER)
            if z is not None:
                out[t] = round(max(z, 0.0) / 1000.0, 2)
        t += QUARTER
    return out
