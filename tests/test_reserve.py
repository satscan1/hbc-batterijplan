"""2.0.0 learned reserve (reserve.py) and solar forecast reliability (zonleer.py)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import reserve  # noqa: E402
import zonleer  # noqa: E402


def test_reserve_starts_ample_and_goes_down():
    unknown = reserve.learned(10, 0.3, None, None)
    assert unknown["kwh"] == 2.0 and unknown["betrouwbaar"] is None
    mid = reserve.learned(10, 0.3, 60, 80)  # the weaker forecast counts
    good = reserve.learned(10, 0.3, 95, 95)
    assert unknown["kwh"] > mid["kwh"] > good["kwh"] >= 0.3
    assert mid["betrouwbaar"] == 60


def test_reserve_bounds():
    assert reserve.learned(10, 0.8, 100, 100)["kwh"] == 0.8  # own margin is the minimum
    assert reserve.learned(2, 5, None, None)["kwh"] == 2  # never above the usable capacity
    assert reserve.learned(0, 0.3, None, None)["kwh"] == 0
    assert reserve.learned(10, 0.3, 50, None)["betrouwbaar"] is None  # one forecast unknown = start ample


def test_solar_book_reliability():
    b = {}
    assert zonleer.reliability(b)["pct"] is None
    assert zonleer.note_forecast(b, "2026-11-01", 10)
    assert not zonleer.note_forecast(b, "2026-11-01", 12)  # once per day
    assert zonleer.note_measured(b, "2026-11-01", 8)
    assert not zonleer.note_measured(b, "2026-11-09", 8)  # no forecast for that day
    zonleer.note_forecast(b, "2026-11-02", 5)
    zonleer.note_measured(b, "2026-11-02", 5)
    assert zonleer.reliability(b)["pct"] is None  # fewer than 3 days
    zonleer.note_forecast(b, "2026-11-03", 3)
    zonleer.note_measured(b, "2026-11-03", 4)
    r = zonleer.reliability(b)
    assert r["dagen"] == 3 and r["pct"] == round(100 * (1 - 3 / 17)) and r["afwijking_kwh"] == 1.0


def test_solar_book_prune():
    b = {"2026-10-01": [1, 1], "2026-11-20": [1, 1]}
    zonleer.prune(b, "2026-11-25")
    assert list(b) == ["2026-11-20"]
