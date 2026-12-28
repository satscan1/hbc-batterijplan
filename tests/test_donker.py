"""2.0.0 dark days: floor for the charge at the end of the price horizon (donker.py) and its effect on the plan."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import donker  # noqa: E402
import plan  # noqa: E402
from test_plan import _inp, _marks  # noqa: E402


def test_floor_needs_two_dark_days_in_a_row():
    assert donker.floor([("a", 1.0, 10.0), ("b", 9.0, 10.0), ("c", 0.5, 10.0)], 8)["vloer"] == 0.0
    f = donker.floor([("a", 1.0, 10.0), ("b", 2.0, 10.0), ("c", 9.0, 10.0)], 20)
    assert f["dagen"] == 2 and f["vloer"] == 17.0 and f["reden"] == "donkere dagen"


def test_floor_capped_by_usable_capacity_and_max_days():
    f = donker.floor([(d, 0.0, 10.0) for d in "abcde"], 12.5)
    assert f["dagen"] == donker.MAX_DAYS and f["tekort"] == 30.0 and f["vloer"] == 12.5


def test_no_forecast_no_floor():
    assert donker.floor([("a", None, 10.0), ("b", None, 10.0)], 10)["vloer"] == 0.0
    assert donker.floor([], 10)["vloer"] == 0.0


def test_end_value_equals_old_without_floor():
    for s in (0, 1.5, 7):
        assert abs(donker.end_value(s, 0.2, 0.3, 0.0) + 0.2 * s) < 1e-12
    assert abs(donker.end_value(5, 0.2, 0.3, 3) + (0.2 * 5 + 0.1 * 3)) < 1e-12


def _case(floor):
    # cheap quarters (HBC low) at 20 ct, then normal ones at 30 ct and a last one at 5 ct (so the cheapest price, the end value
    # per kWh without a floor, is below the cheap quarters); empty battery
    prices = [20] * 8 + [30] * 7 + [5]
    m = _marks(prices, {i: "low" for i in range(8)})
    return plan.compute(_inp(marks=m, capacity=10, soc=[10], charge_w=[5000], discharge_w=[2500], profile=[300] * 24,
                             rule_feed_in=False, end_floor=floor))


def test_plan_charges_more_with_dark_days():
    without, with_floor = _case(0.0), _case(6.0)
    end_without = without["punten"][-1][6]
    end_with = with_floor["punten"][-1][6]
    assert end_with > end_without + 3
    assert all(p[5] != "L" or p[2] == -1 for p in with_floor["punten"])  # still only in quarters where charging is allowed


def test_floor_zero_plan_identical():
    a, b = _case(0.0), plan.compute(_inp(marks=_marks([20] * 8 + [30] * 7 + [5], {i: "low" for i in range(8)}), capacity=10, soc=[10],
                                         charge_w=[5000], discharge_w=[2500], profile=[300] * 24, rule_feed_in=False))
    assert a["punten"] == b["punten"] and a["opbrengst"] == b["opbrengst"]
