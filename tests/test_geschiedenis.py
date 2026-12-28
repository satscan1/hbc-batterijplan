"""Offline tests: the solar gaps after a restart are filled from the recorder history (geschiedenis.py)."""
import os
import sys
from datetime import datetime, timezone
from types import SimpleNamespace

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import geschiedenis  # noqa: E402


def state(t, value, unit="W"):
    return SimpleNamespace(state=value, last_updated=datetime.fromtimestamp(t, timezone.utc), attributes={"unit_of_measurement": unit})


def test_series_in_watt_and_unknown_left_out():
    serie = geschiedenis.reeks([state(900, "1.5", "kW"), state(0, "200"), state(100, "unavailable"), state(200, "nan")])
    assert serie == [(0.0, 200.0), (900.0, 1500.0)]


def test_only_missing_whole_quarters_weighted_by_time():
    serie = [(0.0, 1000.0), (1350.0, 3000.0)]
    got = geschiedenis.zon_kwartieren(serie, 0, 2000, {0})
    assert got == {900: 2.0}  # quarter 0 was measured, the quarter from 1800 is not over
    assert geschiedenis.zon_kwartieren(serie, 0, 2700, set()) == {0: 1.0, 900: 2.0, 1800: 3.0}


def test_nothing_known_stays_empty():
    assert geschiedenis.zon_kwartieren([], 0, 3600, set()) == {}
    assert geschiedenis.zon_kwartieren([(1800.0, 500.0)], 0, 2700, set()) == {1800: 0.5}


if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"):
            v()
            print("ok", k)
