"""A plan never earns less than HBC by itself (pytest or plain python).

Situation: full battery at noon, dynamic contract with all-in prices, horizon up to midnight, HBC marks 16:00-22:00 as expensive,
6 ct minimum price difference. The plan used to hold the charge in the expensive hours, because it counted wear for discharging
that HBC does anyway and valued the leftover charge at the cheapest price: -0.39 EUR against HBC."""
import os
import sys
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import plan  # noqa: E402

T0 = datetime(2026, 12, 28, 12, 0, tzinfo=ZoneInfo("Europe/Amsterdam"))
TODAY = {12: 41, 13: 40.2, 14: 41, 15: 42, 16: 44, 17: 45.5, 18: 45.5, 19: 45, 20: 44, 21: 43, 22: 41.5, 23: 41}


def _inp(hours=12, **kw):
    marks = []
    for i in range(hours * 4):
        h = 12 + i / 4
        price = TODAY[int(h)] if h < 24 else (30 if 25 <= h < 30 else 45)
        marks.append({"start": int((T0 + timedelta(minutes=15 * i)).timestamp() * 1000), "price": price,
                      "mark": "high" if 16 <= h < 22 else None})
    d = dict(now_ts=T0.timestamp(), capacity=9.3, margin=0.3, all_in=True, delta=6.0, rule_feed_in=False, battery_count=2,
             soc=[100, 100], cutoff=[10, 10], charge_w=[2500, 2500], discharge_w=[2500, 2500], marks=marks,
             profile=[1500] * 24, time_zone="Europe/Amsterdam")
    d.update(kw)
    return plan.PlanInput(**d)


def _expensive(r):
    return [(p[3], p[5]) for p in r["punten"] if p[2] == 1]


def test_discharges_in_expensive_hours_like_hbc():
    for hours in (12, 36):
        r = plan.compute(_inp(hours))
        assert r["opbrengst"] >= 0, (hours, r["opbrengst"])
        assert r["kosten_plan"] <= r["kosten_hbc"] + 0.01
        assert len(_expensive(r)) == 24
        assert all(a == "O" and b == "O" for a, b in _expensive(r)), (hours, _expensive(r))


def test_wear_only_on_extra_discharge():
    P = plan._prepare(_inp())
    x = next(q for q in P["Q"] if q["m"] == "high")
    need = x["need"]
    assert plan._cost(x, 5.0, 5.0 - need, P["wear"])[1] == 0.0
    assert abs(plan._cost(x, 5.0, 5.0 - need - 0.5, P["wear"])[1] - 0.5 * P["wear"]) < 1e-9
    normal = P["Q"][0]
    assert abs(plan._cost(normal, 5.0, 4.0, P["wear"])[1] - P["wear"]) < 1e-9


def test_safety_net_follows_hbc_when_the_plan_earns_less(monkeypatch):
    def hold_everything(P, inp):
        rows = [["H", round(P["E"] + P["marge"], 2), round(plan.grid_cost(x, x["need"]), 4)] for x in P["Q"]]
        cost = sum(plan.grid_cost(x, x["need"]) for x in P["Q"])
        return rows, cost, rows[0][2], P["E"], 0.0

    monkeypatch.setattr(plan, "_dp", hold_everything)
    r = plan.compute(_inp())
    assert r["opbrengst"] == 0 and r["kosten_plan"] == r["kosten_hbc"]
    assert [p[6] for p in r["punten"]] == [p[4] for p in r["punten"]]
    assert all(a == b for a, b in _expensive(r))
