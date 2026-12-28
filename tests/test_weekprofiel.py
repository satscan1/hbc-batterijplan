"""2.0.0 consumption profile per weekday as a self-test (weekprofiel.py) and its use in the plan."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import plan  # noqa: E402
import weekprofiel as wp  # noqa: E402
from test_plan import _inp, _marks  # noqa: E402


def _run(weeks, use_of, normal_of):
    st = wp.empty()
    for _w in range(weeks):
        for d in range(7):
            for h in range(24):
                for _q in range(4):
                    wp.learn(st, d, h, use_of(d, h), normal_of(d, h))
    return st


def test_scoring_is_out_of_sample_and_needs_min_n():
    st = wp.empty()
    for _ in range(wp.MIN_N):
        wp.learn(st, 0, 0, 500, 400)
    assert st["ew"] == []  # no score while the cell was not ready before the measurement
    wp.learn(st, 0, 0, 1000, 400)
    assert st["ew"] == [500.0] and st["eu"] == [600.0]  # forecast 500 was made before learning 1000


def test_weekday_profile_wins_when_days_differ():
    use = lambda d, h: 1200 if d == 2 else 300  # noqa: E731 - Wednesday is washing day
    normal = lambda d, h: (1200 + 6 * 300) / 7  # noqa: E731 - the normal profile averages over all days
    st = _run(5, use, normal)
    v = wp.verdict(st)
    assert v["kwartieren"] >= wp.MIN_SCORED and v["actief"] is True and v["fout_week"] < v["fout_7d"]
    t = wp.table(st, [400] * 24)
    assert round(t[2][10]) == 1200 and round(t[3][10]) == 300


def test_normal_profile_stays_when_not_better():
    st = _run(5, lambda d, h: 400, lambda d, h: 400)
    assert wp.verdict(st)["actief"] is False


def test_load_roundtrip_and_bad_data():
    st = _run(3, lambda d, h: 300 + d, lambda d, h: 300)
    again = wp.load({k: v for k, v in st.items()})
    assert again["w"] == st["w"] and again["n"] == st["n"] and len(again["ew"]) == len(st["ew"])
    assert wp.load(None) == wp.empty() and wp.load({"w": "x", "ew": [1], "eu": []})["ew"] == []


def test_plan_uses_weekday_table():
    week = [[300.0] * 24 for _ in range(7)]
    flat = plan.compute(_inp(marks=_marks([20] * 8), profile=[300] * 24))
    table = plan.compute(_inp(marks=_marks([20] * 8), profile=[300] * 24, profile_week=week))
    assert flat["punten"] == table["punten"]
    busy = [[2000.0] * 24 for _ in range(7)]
    more = plan.compute(_inp(marks=_marks([20] * 8), profile=[300] * 24, profile_week=busy))
    assert more["kosten_plan"] > flat["kosten_plan"]
