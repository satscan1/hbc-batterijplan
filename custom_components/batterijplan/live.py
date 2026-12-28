"""The Live window (Meters): the points of the last 30 minutes, who feeds whom and the time remaining.

Taken over from Batterijplan Pro (live.py). Only measured values; nothing here controls anything.
"""
from __future__ import annotations

from collections import deque
from typing import Any

HIST_S = 1800  # seconds of history kept (30 minutes)
BUCKET_S = 10  # one point per 10 seconds: the mean over those 10 seconds
GAP_S = 60  # a pause in the values longer than this is not filled in (restart, sources away)
MEAN_S = 60  # the time remaining uses the mean power of the last minute, so it does not jump with every peak
IDLE_W = 50.0  # below this a battery counts as resting
MAX_MIN = 99 * 60 + 59  # a time longer than this is shown as "more than 99 hours"
AC_NONE_W = 1.0  # an ac_power below this counts as "reports 0"
DC_BUSY_W = 100.0  # a battery doing more than this cannot really have 0 W on the grid side: the ac_power is not usable
OVERSHOOT_W = 100.0  # a grid-to-battery flow up to this, while solar feeds the house, is the regulator overshooting: it counts as house use


class History:
    """Ring of points ``[ts, net, sol, use, bat, None, [unit power, ...], 0, None, [], None, [], mode]`` (W; net + = import, bat + = charging). The empty places are
    figures only Batterijplan Pro has (what its own regulator asks); they stay empty, so the chart of Pro can be used as it is.
    Every number of a point is the MEAN over its own 10 seconds, weighted by time: a value counts from the moment it came in until the next one. ``ts`` is the moment of
    the last value in the point. A pause in the values longer than ``GAP_S`` is not filled in. ``mode`` is what HBC does at the end of the point (see ``hbc_mode``)."""

    _NUM = (("net", 1), ("sol", 2), ("use", 3), ("bat", 4))

    def __init__(self) -> None:
        self.pts: deque[list[Any]] = deque()
        self.modus: str | None = None  # what HBC does as a whole; a new point inherits it
        self._held: dict[str, Any] = {"net": None, "sol": None, "use": None, "bat": None, "units": []}  # the values that hold now (until the next ones come in)
        self._t: float | None = None  # when the held values came in
        self._acc: dict[Any, list[float]] = {}  # the point now: per value [sum of value x seconds, seconds]

    def _take(self, seconds: float) -> None:
        """Count the held values for ``seconds`` in the point now."""
        if seconds <= 0:
            return
        vals: list[tuple[Any, Any]] = [(k, self._held[k]) for k, _ in self._NUM]
        vals += [(("u", i), u) for i, u in enumerate(self._held["units"])]
        for key, v in vals:
            if v is None:
                continue
            a = self._acc.setdefault(key, [0.0, 0.0])
            a[0] += float(v) * seconds
            a[1] += seconds

    def _mean(self, key: Any, held: Any) -> float | None:
        a = self._acc.get(key)
        return a[0] / a[1] if a and a[1] > 0 else (None if held is None else float(held))

    def _row(self) -> None:
        """Write the point now from its means (a value without time yet: the held one)."""
        if not self.pts:
            return
        p = self.pts[-1]
        rnd = lambda v: None if v is None else round(v)  # noqa: E731
        for k, i in self._NUM:
            p[i] = rnd(self._mean(k, self._held[k]))
        p[6] = [rnd(self._mean(("u", i), u)) for i, u in enumerate(self._held["units"])]
        p[12] = self.modus

    def add(self, now: float, net: float | None, sol: float | None, use: float | None, bat: float | None, units: list[float | None]) -> None:
        new = not self.pts or int(self.pts[-1][0] // BUCKET_S) != int(now // BUCKET_S)
        if self._t is not None and 0 < now - self._t <= GAP_S:
            start = int(now // BUCKET_S) * BUCKET_S
            if new:
                self._take(min(now, int(self._t // BUCKET_S) * BUCKET_S + BUCKET_S) - self._t)  # the end of the point before
                self._row()
                self._acc = {}
                self._take(now - max(start, self._t))  # the start of this point held the values before
            else:
                self._take(now - self._t)
        elif new:
            self._row()
            self._acc = {}
        self._held = {"net": net, "sol": sol, "use": use, "bat": bat, "units": list(units)}
        self._t = now
        if new:
            self.pts.append([round(now, 1), None, None, None, None, None, [], 0, None, [], None, [], None])
        else:
            self.pts[-1][0] = round(now, 1)
        self._row()
        while self.pts and self.pts[0][0] < now - HIST_S:
            self.pts.popleft()

    def set_modus(self, modus: str | None) -> None:
        """What HBC does as a whole now; the newest point gets it too."""
        self.modus = modus
        self._row()

    def rows(self) -> list[list[Any]]:
        return [list(p) for p in self.pts]

    def mean(self, now: float, pick: Any, window: float = MEAN_S) -> float | None:
        vals = [v for p in self.pts if p[0] >= now - window for v in [pick(p)] if v is not None]
        return sum(vals) / len(vals) if vals else None


def flows(net: float | None, sol: float | None, bat: float | None, use: float | None, ev: float = 0.0, grid_charge: bool = False) -> dict[str, int] | None:
    """Watts between the nodes. ``net`` + import / - export, ``bat`` + charging / - discharging, ``use`` the house WITHOUT the car, ``ev`` the car (the charger).

    Sources: solar, grid import, battery discharge. Sinks: house, car, battery charge, grid export. The car takes from solar first, then from the grid, and from the battery last (``bat_auto`` is 0 unless the others cannot give it); the grid feeds the house first, then solar covers the rest, then the battery;
    the battery charges from solar first, then from the grid (so net→battery only when the grid delivers more than the house uses).
    The measurements close by construction (use = net + solar - bat - ev, see the coordinator), so every watt has a place: solar + grid import + battery discharge = house + car + battery charge +
    grid export, in whole watts (the house is what is left after the car and the battery, so the rounding closes too). None while a measurement is missing.

    The small rest of grid to battery that remains while solar feeds the house (the regulator overshooting, for instance 64 W) is counted as house use:
    that part of the solar goes to the battery and the grid feeds the house for the same amount. The totals per node do not change. This is not done when
    HBC really charges from the grid (``grid_charge``), and not when there is no solar to take its place."""
    if net is None or bat is None or use is None:
        return None
    s = float(round(max(sol or 0.0, 0.0)))  # whole watts from here on, so the sums close exactly
    g, e = float(round(max(net, 0.0))), float(round(max(-net, 0.0)))
    ch, di = float(round(max(bat, 0.0))), float(round(max(-bat, 0.0)))
    car = float(round(max(ev or 0.0, 0.0)))
    house_w = float(round(max(use, 0.0)))
    bal = s + g + di - ch - e - car  # what is left for the house when everything is counted
    if abs(bal - house_w) <= 3.0:
        house_w = max(bal, 0.0)  # a rounding difference of a few watts goes to the house: the five sums close exactly
    left = {"s": s, "g": g, "d": di}

    def take(sink: float, order: str) -> dict[str, float]:
        got: dict[str, float] = {}
        for src in order:
            x = min(sink, left[src])
            if x > 0:
                got[src] = x
                left[src] -= x
                sink -= x
        return got

    auto = take(car, "sgd")
    house = take(house_w, "gsd")  # grid feeds the house first, then solar, then battery
    batt = take(ch, "sg")
    outp = take(e, "sd")
    f = {"zon_huis": house.get("s", 0.0), "zon_bat": batt.get("s", 0.0), "zon_net": outp.get("s", 0.0), "net_huis": house.get("g", 0.0),
         "net_bat": batt.get("g", 0.0), "bat_huis": house.get("d", 0.0), "bat_net": outp.get("d", 0.0),
         "zon_auto": auto.get("s", 0.0), "net_auto": auto.get("g", 0.0), "bat_auto": auto.get("d", 0.0)}
    x = f["net_bat"]
    if not grid_charge and 0 < x <= OVERSHOOT_W and f["zon_huis"] >= x:
        f["zon_bat"] += x
        f["zon_huis"] -= x
        f["net_huis"] += x
        f["net_bat"] = 0.0
    return {k: int(round(v)) for k, v in f.items()}


def grid_side(units: list[tuple[float | None, float | None]]) -> float | None:
    """The batteries at the grid side (W), so the losses of the inverter do not count as house use. Per battery ``(battery_power, ac_power)``: the size of
    ac_power with the sign of battery_power. None (keep the figure at the battery side) without batteries, when a value is missing, or when an ac_power
    reports 0 while its battery does more than ``DC_BUSY_W``."""
    total = 0.0
    for dc, ac in units:
        if dc is None or ac is None or (abs(ac) < AC_NONE_W and abs(dc) > DC_BUSY_W):
            return None
        total += abs(ac) if dc > 0 else -abs(ac) if dc < 0 else 0.0
    return total if units else None


def remaining(power_w: float | None, now_kwh: float | None, total_kwh: float) -> dict[str, Any] | None:
    """How long the battery lasts at this power (discharging), or how long until it is full (charging); resting below 50 W. None while unknown.
    ``kwh``: what is in it now; while charging what still fits."""
    if power_w is None or now_kwh is None:
        return None
    if power_w <= -IDLE_W:
        return {"soort": "ontladen", "min": min(int(now_kwh * 1000 / -power_w * 60), MAX_MIN), "kwh": round(now_kwh, 2)}
    if power_w >= IDLE_W:
        return {"soort": "laden", "min": min(int(max(total_kwh - now_kwh, 0.0) * 1000 / power_w * 60), MAX_MIN), "kwh": round(max(total_kwh - now_kwh, 0.0), 2)}
    return {"soort": "rust", "min": None, "kwh": round(now_kwh, 2)}


# the modes of HBC in the words the chart of Batterijplan Pro uses
HBC_MODES = {"Self-consumption": "nom", "Charge PV": "laden_zon", "Charge": "laden_net", "Sell": "terugleveren", "Standby / peak shave": "vasthouden"}


def hbc_mode(strategy: str | None, dynamic_mode: str | None) -> str | None:
    """What HBC does now: its strategy, and under Dynamic the mode of the price class of this quarter. ``rust`` for a mode the chart does not know, None while unknown."""
    if strategy is None:
        return None
    m = dynamic_mode if strategy == "Dynamic" else strategy
    return None if m is None else HBC_MODES.get(m, "rust")
