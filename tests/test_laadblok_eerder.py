"""Offline tests: move a grid-charge block to an earlier, cheaper block of the same length (issue #12, plan._earlier_charge)."""
import math
import os
import random
import re
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import plan  # noqa: E402

BASE = 1793805300


def _marks(prices, marks):
    return [{"start": (BASE + i * 900) * 1000, "price": p, "mark": marks.get(i)} for i, p in enumerate(prices)]


def _inp(**kw):
    d = dict(now_ts=BASE - 90, capacity=10, margin=0.3, battery_count=1, soc=[13], cutoff=[10], charge_w=[2500], discharge_w=[2500],
             profile=[400] * 24, time_zone="Europe/Amsterdam")
    d.update(kw)
    return plan.PlanInput(**d)


def _day(rnd):
    """A day and a half with a cheap night, a dip at noon and an evening peak; all rules and countries mixed."""
    n, st, lo = rnd.choice([60, 96, 120]), rnd.randrange(96), rnd.uniform(5, 18)
    q = [(i + st) % 96 for i in range(n)]
    noon = rnd.uniform(3, 8)
    prices = [round(lo + 6 - 5 * math.exp(-((h - 12) / 9) ** 2) - noon * math.exp(-((h - 54) / 9) ** 2)
                    + 15 * math.exp(-((h - 74) / 8) ** 2) + rnd.uniform(-0.6, 0.6), 2) for h in q]
    order = sorted(range(n), key=lambda i: prices[i])
    marks = {**{i: "low" for i in order[:n // 5]}, **{i: "high" for i in order[-(n // 5):]}}
    sun = rnd.choice([0, 0.5, 2.5])
    pv = {(BASE + i * 900) // 1800 * 1800: sun * max(0.0, math.sin((h - 32) / 32 * math.pi)) if 32 <= h < 64 else 0.0 for i, h in enumerate(q)}
    return _inp(capacity=rnd.choice([5, 10, 15]), soc=[rnd.uniform(10, 80)], charge_w=[rnd.choice([1200, 2500, 5000])],
                marks=_marks(prices, marks), profile=[rnd.uniform(200, 900) for _ in range(24)], pv=pv, pv10=pv,
                charge_any=rnd.random() < 0.5, end_floor=rnd.choice([0, 0, 3]), sell_reserve=rnd.random() < 0.3,
                rule_charge=rnd.random() < 0.9, rule_hold=rnd.random() < 0.9, prev_l_run=rnd.choice([0, 0, 1]), grid_step=0.1,
                **({"country": "be", "limit_w": 2500} if rnd.random() < 0.4 else {}))


def _before(inp):
    """The plan of the dp without the shift."""
    keep = plan._earlier_charge
    plan._earlier_charge = lambda *_a: None
    try:
        return plan.compute(inp)
    finally:
        plan._earlier_charge = keep


def _acts(r):
    return "".join(p[5] for p in r["punten"])


# block of two at 10.1 ct (quarters 4 and 5); an earlier block of two at 10.0 ct (quarters 0 and 1)
PRICES = [10.0, 10.0, 12, 12, 10.1, 10.1, 30, 30, 30, 30]
MARKS = {0: "low", 1: "low", 4: "low", 5: "low", 6: "high", 7: "high", 8: "high", 9: "high"}


def _case(acts, **kw):
    inp = _inp(marks=_marks(PRICES, MARKS), **kw)
    P = plan._prepare(inp)
    return inp, P, plan._earlier_charge(P, inp, list(acts))


def test_block_moves_to_earlier_cheaper_block():
    _i, _P, r = _case("ZZZZLLOOOO")
    assert r is not None and "".join(x[0] for x in r[0]) == "LLZZZZOOOO"


def test_result_is_the_full_plan_of_the_new_actions():
    inp, P, r = _case("ZZZZLLOOOO")
    ev = plan.evaluate_actions(inp, [x[0] for x in r[0]], P)
    assert abs(r[1] - ev["cost"]) < 1e-9 and abs(r[3] - ev["end"]) < 1e-9 and abs(r[4] - ev["wear"]) < 1e-9
    assert abs(sum(x[2] for x in r[0]) - r[1]) < 0.001 and abs(r[0][0][2] - r[2]) < 1e-4


def test_no_shift_to_a_dearer_equal_or_later_block():
    assert _case("LLZZZZOOOO")[2] is None
    for first in (10.1, 10.2):
        inp = _inp(marks=_marks([first] * 2 + PRICES[2:], MARKS))
        assert plan._earlier_charge(plan._prepare(inp), inp, list("ZZZZLLOOOO")) is None


def test_limit_of_half_a_cent():
    """Just within the limit the shift goes on, just above it does not; for the grid cost and for the total."""
    P = {"Q": [{"lim": None}]}
    old = {"total": 1.0, "cost": 1.0, "levels": [1.0], "nets": [0.1]}
    assert plan.SHIFT_MAX_EUR == 0.005
    assert plan._shift_ok(P, old, {**old, "total": 1.0049, "cost": 1.0049})
    assert not plan._shift_ok(P, old, {**old, "total": 1.0051})
    assert not plan._shift_ok(P, old, {**old, "cost": 1.0051})


def test_never_less_charge_and_never_newly_above_the_peak_limit():
    P = {"Q": [{"lim": 0.625}]}
    old = {"total": 1.0, "cost": 1.0, "levels": [1.0], "nets": [0.6]}
    assert not plan._shift_ok(P, old, {**old, "total": 0.5, "cost": 0.5, "levels": [0.99]})
    assert not plan._shift_ok(P, old, {**old, "total": 0.5, "cost": 0.5, "nets": [0.63]})
    assert plan._shift_ok(P, {**old, "nets": [0.7]}, {**old, "nets": [0.7]})  # was above it already (house use): not worse


def test_peak_limit_blocks_the_shift():
    """BE: house use of 2.4 kW in the first hours leaves no room to charge there."""
    prof = [400] * 24
    prof[datetime.fromtimestamp(BASE, ZoneInfo("Europe/Amsterdam")).hour] = 2400
    kw = dict(country="be", limit_w=2500)
    assert _case("ZZZZLLOOOO", **kw)[2] is not None
    assert _case("ZZZZLLOOOO", profile=prof, **kw)[2] is None


def test_rule_charge_off_and_single_quarter_stay():
    assert _case("LLZZLLOOOO", rule_charge=False)[2] is None  # HBC charges in every cheap quarter: nothing can move
    assert _case("ZZZZLZOOOO")[2] is None  # shorter than the minimum block


def test_whole_days_charge_earlier_within_all_limits():
    """A whole day through the planner: the plan charges at an earlier, cheaper moment and costs at most half a cent more."""
    moved = 0
    rnd = random.Random(1)
    for _ in range(60):
        inp = _day(rnd)
        a, b = _before(inp), plan.compute(inp)
        if _acts(a) == _acts(b):
            assert a == b  # not one value differs without a shift
            continue
        moved += 1
        _check(inp, a, b)
    assert moved >= 2, moved


def _check(inp, a, b):
    P = plan._prepare(inp)
    aa, bb = _acts(a), _acts(b)
    old, new = plan._replay(P, list(aa)), plan._replay(P, list(bb))
    assert aa.count("L") == bb.count("L")
    ia, ib = ([i for i, c in enumerate(s) if c == "L"] for s in (aa, bb))
    assert all(y <= x for x, y in zip(ia, ib))  # only earlier
    assert sum(P["Q"][i]["b"] for i in ib) < sum(P["Q"][i]["b"] for i in ia)  # and cheaper
    assert new["total"] <= old["total"] + 0.005 + 1e-9 and new["cost"] <= old["cost"] + 0.005 + 1e-9
    assert min(new["levels"]) >= -1e-9 and max(new["levels"]) <= P["top"] + 1e-9
    assert all(y >= x - 1e-6 for x, y in zip(old["levels"], new["levels"]))
    for x, c, n0, n1 in zip(P["Q"], bb, old["nets"], new["nets"]):
        assert c in plan.allowed_actions(x["m"], inp, x["own"])
        assert x["lim"] is None or n1 <= max(n0, x["lim"]) + 0.00051
    assert _short(bb) <= _short(aa)  # no new block shorter than half an hour


def _short(acts):
    return sum(len(b) < plan.MIN_CHARGE_QUARTERS for b in re.findall("L+", acts))


if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"):
            v()
            print("ok", k)
