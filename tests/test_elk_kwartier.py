"""2.0.0 rule 'charge in any cheap quarter': own cheap quarters (HBC's rule without the hours cap), the plan may charge there,
and the main strategy of HBC goes to Charge only for such a block (steering.any_quarter_charge)."""
import os
import random
import sys
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import hbcmarks  # noqa: E402
import plan  # noqa: E402
import steering  # noqa: E402
from test_plan import T0, _inp, _marks, _rand_input  # noqa: E402

TZ = ZoneInfo("Europe/Amsterdam")


def _hbc_marks(prices, hours):
    """Marks as HBC sets them (cap ``hours`` cheap and expensive hours per day), in the plan's mark format."""
    m = _marks(prices)
    days = [plan.datetime.fromtimestamp(x["start"] / 1000, TZ).date() for x in m]
    for x, k in zip(m, hbcmarks.mark_quarters(prices, days, 6, hours, hours)):
        x["mark"] = k
    return m


def test_own_low_contains_hbc_low_and_more_without_cap():
    prices = [5, 6, 7, 8, 30, 31, 32, 33, 9, 10, 34, 35]
    m = _hbc_marks(prices, 0.5)  # HBC: 2 cheap quarters per day
    own = plan.own_low_marks(m, 6, 4, TZ)
    hbc_low = [x["mark"] == "low" for x in m]
    assert sum(hbc_low) == 2
    assert all(o for o, h in zip(own, hbc_low) if h)
    assert sum(own) > sum(hbc_low)
    assert not any(o and x["mark"] == "high" for o, x in zip(own, m))


def test_rule_off_plan_identical_to_before():
    rnd = random.Random(2511)
    for _ in range(25):
        inp = _rand_input(rnd, rnd.randint(8, 60))
        a = plan.compute(inp)
        inp.charge_any = False
        b = plan.compute(inp)
        assert a["punten"] == b["punten"] and a["kosten_plan"] == b["kosten_plan"]


def test_rule_on_charges_in_own_cheap_quarter_and_never_dearer():
    prices = [5, 6, 7, 8, 9, 10, 40, 41, 42, 43, 44, 45]
    m = _hbc_marks(prices, 0.25)  # HBC marks only 1 quarter cheap
    base = dict(marks=m, capacity=10, soc=[11], charge_w=[2500], discharge_w=[2500], profile=[800] * 24, rule_feed_in=False)
    off = plan.compute(_inp(**base))
    on = plan.compute(_inp(charge_any=True, **base))
    l_off = [p for p in off["punten"] if p[5] == "L"]
    l_on = [p for p in on["punten"] if p[5] == "L"]
    assert all(p[2] == -1 for p in l_off)
    assert any(p[2] != -1 for p in l_on), "with the rule on, the plan charges in a quarter HBC does not call cheap"
    assert on["kosten_plan"] <= off["kosten_plan"] + 1e-6


def test_rule_on_random_never_dearer_and_l_only_in_own_cheap():
    rnd = random.Random(77)
    for _ in range(20):
        inp = _rand_input(rnd, rnd.randint(8, 48))
        inp.rule_charge = True
        off = plan.compute(inp)
        inp.charge_any = True
        on = plan.compute(inp)
        P = plan._prepare(inp)
        ev_on = plan.evaluate_actions(inp, [p[5] for p in on["punten"]], P)
        ev_off = plan.evaluate_actions(inp, [p[5] for p in off["punten"]], P)
        assert ev_on["objective"] <= ev_off["objective"] + 0.02  # switch penalty tolerance
        for x, p in zip(P["Q"], on["punten"]):
            if p[5] == "L":
                assert x["m"] == "low" or x["own"]


def _pt(action, kind):
    return [T0, 10.0, kind, "Z", 1.0, action, 1.0, 0, 0]


def test_any_quarter_charge_takeover_rules():
    kw = dict(live=True, contract_dynamic=True, rule_charge=True, rule_any=True, strategy="Dynamic", strat_orig=None)
    assert steering.any_quarter_charge(first_point=_pt("L", 0), **kw)[0] is True
    assert steering.any_quarter_charge(first_point=_pt("L", -1), **kw)[0] is False  # HBC charges itself
    assert steering.any_quarter_charge(first_point=_pt("Z", 0), **kw)[0] is False
    for k, v in (("live", False), ("contract_dynamic", False), ("rule_charge", False), ("rule_any", False)):
        assert steering.any_quarter_charge(first_point=_pt("L", 0), **{**kw, k: v})[0] is False
    for other in ("Timed", "Full stop", "Self-consumption", "Charge", None):
        assert steering.any_quarter_charge(first_point=_pt("L", 0), **{**kw, "strategy": other})[0] is False
    ours = {**kw, "strategy": "Charge", "strat_orig": "Dynamic"}
    assert steering.any_quarter_charge(first_point=_pt("L", -1), **ours)[0] is True  # block goes on over an HBC-cheap quarter
    assert steering.any_quarter_charge(first_point=_pt("H", 0), **ours)[0] is False  # block ends: back to Dynamic


def test_one_strategy_change_per_quarter():
    h = steering.hold_switch
    assert h(want=True, ours=False, forced=False, quarter=900, last_switch_quarter=None) is True
    assert h(want=False, ours=True, forced=False, quarter=900, last_switch_quarter=900) is True  # no flip back in the same quarter
    assert h(want=False, ours=True, forced=False, quarter=1800, last_switch_quarter=900) is False  # next quarter: back to Dynamic
    assert h(want=False, ours=True, forced=True, quarter=900, last_switch_quarter=900) is False  # rule off: back at once
    assert h(want=True, ours=True, forced=False, quarter=900, last_switch_quarter=900) is True
