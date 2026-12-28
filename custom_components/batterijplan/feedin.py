"""Counter of the energy Batterijplan measured going to the grid, per day (no Home Assistant imports).

The contract model has two limits in kWh per year (the bonus in percent and the add-on in two tiers). Batterijplan has no other source for "what did I feed in this year": the
ledger of the benefit keeps euros, and the quarter rows are cleared after 35 days. So Batterijplan keeps this small counter itself: one number per day, from the measured grid
exchange (only the quarters in which energy went to the grid). What was fed in before Batterijplan counted can be filled in as a start value (setting ``teruglever_beginstand_kwh``).
"""
from __future__ import annotations

from typing import Any

KEEP_DAYS = 800  # a bit over two years: enough for a calendar year and a contract year
BATTERY_SHARE = False  # the counter holds everything that went to the grid (solar surplus and battery power): the meter does not see the difference, and neither does the supplier


class ExportBook:
    def __init__(self) -> None:
        self.days: dict[str, float] = {}  # ISO day -> kWh fed in on that day
        self.first_day: str | None = None  # the first day Batterijplan counted
        self.imports: dict[str, float] = {}  # ISO day -> kWh taken from the grid on that day (24-11-2026: for saldering, "up to the own consumption")
        self.first_import: str | None = None  # the first day Batterijplan counted what was taken from the grid

    def add(self, day: str, kwh: float) -> None:
        """Add the kWh fed in during one settled quarter (0 and negative values are ignored)."""
        if self.first_day is None or day < self.first_day:
            self.first_day = day
        if kwh > 0:
            self.days[day] = round(self.days.get(day, 0.0) + kwh, 4)
        for d in sorted(self.days)[:-KEEP_DAYS]:
            del self.days[d]

    def add_import(self, day: str, kwh: float) -> None:
        """Add the kWh taken from the grid during one settled quarter (0 and negative values are ignored)."""
        if self.first_import is None or day < self.first_import:
            self.first_import = day
        if kwh > 0:
            self.imports[day] = round(self.imports.get(day, 0.0) + kwh, 4)
        for d in sorted(self.imports)[:-KEEP_DAYS]:
            del self.imports[d]

    def salder_ruimte(self, start: str) -> float:
        """Saldering: kWh taken from the grid minus kWh fed in from ``start`` (ISO day) on, both as Batterijplan counted them. Above 0: feed-in still gets the energy tax back."""
        if self.first_import is None:
            return 0.0  # nothing taken from the grid counted yet: no room
        start = max(start, self.first_import)  # feed-in from before Batterijplan counted the import does not eat the room
        return sum(v for d, v in self.imports.items() if d >= start) - sum(v for d, v in self.days.items() if d >= start)

    def since(self, year_start: str, start_kwh: float = 0.0) -> float:
        """kWh fed in from ``year_start`` (ISO day) on. The start value only counts in the year in which Batterijplan began counting (it is what was fed in before that)."""
        total = sum(v for d, v in self.days.items() if d >= year_start)
        if start_kwh > 0 and (self.first_day is None or self.first_day >= year_start):
            total += start_kwh
        return total

    def to_dict(self) -> dict[str, Any]:
        return {"dagen": dict(self.days), "eerste": self.first_day, "afname": dict(self.imports), "eerste_afname": self.first_import}

    @classmethod
    def from_dict(cls, d: dict[str, Any] | None) -> "ExportBook":
        b = cls()
        if isinstance(d, dict):
            days = d.get("dagen")
            if isinstance(days, dict):
                b.days = {str(k): float(v) for k, v in days.items() if isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0}
            first = d.get("eerste")
            b.first_day = str(first) if isinstance(first, str) else None
            imp = d.get("afname")
            if isinstance(imp, dict):
                b.imports = {str(k): float(v) for k, v in imp.items() if isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0}
            fi = d.get("eerste_afname")
            b.first_import = str(fi) if isinstance(fi, str) else None
        return b
