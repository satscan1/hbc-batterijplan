"""Offline tests: what is kept for 'yesterday' in the plan chart (gisteren.py)."""
import os
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan"))
import gisteren  # noqa: E402

AMS = ZoneInfo("Europe/Amsterdam")


def ts(d, h, m=0, mo=11):
    return int(datetime(2026, mo, d, h, m, tzinfo=AMS).timestamp())


def point(t, hbc="Z", plan="L", price=12.5, kind=-1):
    return [t, price, kind, hbc, 1.0, plan, 2.0, 0, 0]


def test_yesterday_shows_choice_and_measurement():
    store, t = {}, ts(16, 23, 45)
    gisteren.chosen(store, point(t, plan="Z"))
    gisteren.chosen(store, point(t, plan="L"))  # a later plan run for the same quarter wins
    gisteren.measured(store, t, 4.237, t + 900)
    gisteren.chosen(store, point(t))            # and does not wipe the measurement
    assert gisteren.points(store, {str(t): [12.5, 300, 1500]}, ts(17, 10), AMS) == [[t, 12.5, -1, "Z", 0, "L", 4.24, 1.5, 0]]


def test_only_yesterday_and_only_complete_quarters():
    store = {}
    for d, h in ((15, 12), (16, 12), (16, 13), (17, 0)):
        gisteren.chosen(store, point(ts(d, h)))
        gisteren.measured(store, ts(d, h), None if h == 13 else 3.0, ts(d, h) + 900)
    assert [p[0] for p in gisteren.points(store, {}, ts(17, 10), AMS)] == [ts(16, 12)]
    assert gisteren.points(store, {}, ts(17, 10), AMS)[0][7] == 0.0  # no solar measured
    assert gisteren.points({}, {}, ts(17, 10), AMS) == []


def test_two_days_are_kept_not_more():
    store = {}
    for h in range(0, 80):
        gisteren.chosen(store, point(ts(10, 0) + h * 3600))
    now = ts(10, 0) + 80 * 3600
    gisteren.measured(store, now, 1.0, now)
    assert min(int(k) for k in store) == now - gisteren.KEEP_S


def test_all_of_yesterday_on_the_25_hour_day():
    store, start = {}, ts(25, 0, mo=10)
    for i in range(100):
        gisteren.chosen(store, point(start + i * 900))
        gisteren.measured(store, start + i * 900, 2.0, start + i * 900 + 900)
    assert len(gisteren.points(store, {}, ts(26, 23, 45, mo=10), AMS)) == 100


if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"):
            v()
            print("ok", k)
