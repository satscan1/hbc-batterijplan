"""Check of the feed-in price (no Home Assistant imports; v1.1.0, 17-12-2026).

Some suppliers publish the feed-in price of this moment in a sensor of their own (the ending of the key is ``current_return_price``). Batterijplan compares it with its own calculation for the same
quarter and tells when the difference stays. Nothing is replaced: Batterijplan keeps calculating with its own price; this only says that the contract settings may not match the real price.

(22-12-2026, v1.2.0, E4) The supplier shows its price without VAT and without the energy tax back. Up to and including 31-12-2026 Batterijplan's own price holds both while saldering counts, so both are taken off
before the two are compared (``engine.saldering_nu``). From 1-1-2027 Batterijplan calculates without VAT too: nothing is taken off. The Zonneplan integration has this sensor since 2026.12.0 and has always shown it without VAT;
older versions do not have the sensor, so there is nothing to tell apart.
"""
from __future__ import annotations

from typing import Any

KEYS = ("current_return_price",)  # the ending of the translation key or the unique id of such a sensor
EXTRA_KEYS = ("return_price",)
VERSCHIL = 0.005  # EUR/kWh: a difference of half a cent or more counts
MIN_SPAN_S = 3 * 3600.0  # it must have lasted this long ...
MIN_N = 20  # ... with at least this many looks ...
MIN_AANDEEL = 0.8  # ... of which this share was off, always in the same direction
HOUD_S = 24 * 3600.0
MAX_N = 400


def zoek(items: list[tuple[str, str, str]]) -> str | None:
    """The entity id of the supplier's feed-in price sensor. ``items``: (entity id, unique id, translation key) of every sensor; the translation key or the unique id decides, not the name."""
    for key in KEYS:
        for eid, uid, tk in items:
            if eid.startswith("sensor.") and not eid.startswith("sensor.batterijplan") and ((tk or "") == key or (uid or "").endswith("_" + key) or (uid or "") == key):
                return eid
    return None


def getal(v: Any) -> float | None:
    try:
        x = float(v)
    except (TypeError, ValueError):
        return None
    return x if x == x and abs(x) < 10 else None


class Controle:
    def __init__(self) -> None:
        self.rows: list[tuple[float, float, float, float]] = []  # (time, supplier, own, saldering) in EUR/kWh: the saldering is what Batterijplan adds to its own price and the supplier does not show (the energy tax back and the VAT)
        self.sensor: str | None = None

    def add(self, now: float, leverancier: float | None, eigen: float | None, saldering: float = 0.0) -> None:
        if leverancier is None or eigen is None:
            return
        self.rows.append((now, leverancier, eigen, float(saldering or 0.0)))  # not cut off at 0: at a very low market price the VAT part is negative
        self.rows = [r for r in self.rows[-MAX_N:] if now - r[0] <= HOUD_S]

    def status(self) -> dict[str, Any]:
        """``blijvend``: True when the difference stays; the other fields are what the report shows (ct/kWh). The saldering (the energy tax back and the VAT, up to the own consumption) is in Batterijplan's own price
        but not in the price the supplier shows: it is taken off first, so only what is left counts as a difference. ``door_saldering``: the difference now is the saldering."""
        out: dict[str, Any] = {"sensor": self.sensor, "aantal": len(self.rows), "blijvend": False, "verschil_ct": None, "leverancier_ct": None, "eigen_ct": None,
                               "saldering_ct": 0.0, "door_saldering": False}
        if not self.rows:
            return out
        t, lev, eig, sal = self.rows[-1]
        out.update({"leverancier_ct": round(lev * 100, 2), "eigen_ct": round(eig * 100, 2), "saldering_ct": round(sal * 100, 2), "verschil_ct": round((lev - (eig - sal)) * 100, 2)})
        out["door_saldering"] = abs(sal) > 1e-9 and abs(lev - (eig - sal)) < VERSCHIL and abs(lev - eig) >= VERSCHIL
        diffs = [r[1] - (r[2] - r[3]) for r in self.rows]
        span = self.rows[-1][0] - self.rows[0][0]
        for sign in (1.0, -1.0):
            off = [d for d in diffs if d * sign >= VERSCHIL]
            if len(self.rows) >= MIN_N and span >= MIN_SPAN_S and len(off) / len(diffs) >= MIN_AANDEEL:
                out["blijvend"] = True
                out["gem_verschil_ct"] = round(sum(off) / len(off) * 100, 2)
        return out
