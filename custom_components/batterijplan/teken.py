"""Does the battery sensor measure the wrong way round? (no Home Assistant imports)

Batterijplan counts grid import, solar and battery discharge as +. After sunset their sum is the house use and can never be
clearly below zero. A warning needs all of this for 10 minutes without a break:
  * the sun is below the horizon, and grid and battery have a value (the caller counts solar without a value as 0 W);
  * grid + solar + battery < -100 W;
  * the battery does at least 200 W;
  * with the battery sign reversed the sum does add up.
The warning stays until the sum is shown to be right for 10 minutes (the reversed sign would then be impossible), or until
the check is reset (switch or sensor changed). Charging cannot show a wrong sign, so it does not clear the warning either.
"""
from __future__ import annotations

LIMIT_W = -100.0
MIN_BATTERY_W = 200.0
HOLD_S = 600.0
GAP_S = 60.0  # a longer break between readings restarts the 10 minutes


class SignCheck:
    def __init__(self) -> None:
        self.warn = False
        self._since: float | None = None
        self._last = 0.0

    def observe(self, ts: float, night: bool, net: float | None, solar: float | None, battery: float | None) -> bool:
        """One reading (W, sign as Batterijplan uses it now; None = no value). True when ``warn`` changed."""
        evidence = False
        if night and net is not None and solar is not None and battery is not None and abs(battery) >= MIN_BATTERY_W:
            used, reversed_ = net + solar + battery, net + solar - battery
            # without a warning: look for proof of a wrong sign; with a warning: for proof of a right one
            low, other = (used, reversed_) if not self.warn else (reversed_, used)
            evidence = low < LIMIT_W <= other
        if not evidence:
            self._since = None
            return False
        if self._since is None or ts - self._last > GAP_S:
            self._since = ts
        self._last = ts
        if ts - self._since < HOLD_S:
            return False
        self.warn = not self.warn
        self._since = None
        return True
