"""2.0.0 solar risk margin that grows with the lead time (zonmarge.py) and its use in the plan."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import plan  # noqa: E402
import zonmarge  # noqa: E402
from test_plan import T0, _inp  # noqa: E402


def test_margin_grows_with_lead_time():
    vals = [zonmarge.cautious(3.0, 1.0, h) for h in (0, 6, 12, 24, 48, 96, 200)]
    assert vals[0] == 2.0  # halfway now
    assert vals[3] == 1.0  # full P10 from 24 h
    assert all(a >= b for a, b in zip(vals, vals[1:]))
    assert abs(vals[4] - 0.9) < 1e-9 and vals[-1] == 0.7  # 10 % less per further day, floor 70 % of P10


def test_bounds_and_missing_p10():
    assert zonmarge.cautious(0, 0, 3) == 0
    assert zonmarge.cautious(None, None, 3) == 0
    assert zonmarge.cautious(2.0, 3.0, 0) == 2.0  # P10 above P50 is clipped: never above P50
    assert abs(zonmarge.cautious(2.0, None, 24) - 1.2) < 1e-9  # assumed P10 = 0.6 x P50


def test_day_totals():
    day = 86400
    p50 = {T0 + 90 + i * 1800: 2.0 for i in range(96)}
    p10 = {k: 1.0 for k in p50}
    tot = zonmarge.day_totals(p50, p10, T0 + 90, lambda ts: (ts - T0) // day)
    assert tot[0] > tot[1] > 0  # tomorrow counts more cautiously than today


def test_plan_uses_margin_only_when_on():
    half = (T0 + 90) // 1800 * 1800
    kw = dict(pv={half: 2.0, half + 1800: 3.0}, pv10={half: 1.2, half + 1800: 2.5})
    off = plan.compute(_inp(**kw))
    on = plan.compute(_inp(solar_margin=True, **kw))
    assert off["punten"][0][8] == 1.2
    assert 1.2 < on["punten"][0][8] < 2.0
    assert on["punten"][0][7] == 2.0
