"""The Meters window (live.py): the points of the last 30 minutes, who feeds whom, the time remaining and what HBC does."""
import ast
import os
import re
import random
import sys
import time
from types import SimpleNamespace as NS

SRC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
sys.path.insert(0, SRC)
import live  # noqa: E402
import plan  # noqa: E402
import steering  # noqa: E402


def test_a_point_is_the_mean_over_its_ten_seconds():
    h = live.History()
    h.modus = "nom"
    h.add(1000, 100, 0, 400, -300, [-300])
    h.add(1005, 300, 0, 400, -100, [-100])
    h.add(1010, 0, 0, 400, -400, [-400])
    first, last = h.rows()
    assert first[1] == 200 and first[4] == -200 and first[6] == [-200] and first[12] == "nom"
    assert last[1] == 0 and len(last) == 13 and last[7] == 0 and last[8] is None


def test_thirty_minutes_and_no_filled_in_pause():
    h = live.History()
    for t in range(0, 4000, 10):
        h.add(t, 50, None, 50, 0, [])
    rows = h.rows()
    assert rows[0][0] >= 3990 - live.HIST_S and len(rows) <= live.HIST_S / live.BUCKET_S + 1 and rows[-1][2] is None
    h.add(4000 + live.GAP_S * 3, 900, None, 900, 0, [])
    assert h.rows()[-1][1] == 900 and h.rows()[-2][1] == 50


def test_rows_are_copies():
    h = live.History()
    h.add(10, 1, 1, 1, 1, [])
    h.rows()[0][1] = 999
    assert h.rows()[0][1] == 1


def test_flows_always_close():
    r = random.Random(5)
    for _ in range(3000):
        net, sol, bat, ev = r.uniform(-5000, 5000), r.uniform(0, 6000), r.uniform(-5000, 5000), r.choice([0, 0, r.uniform(0, 11000)])
        use = net + sol - bat - ev
        if use < 0:
            continue
        f = live.flows(net, sol, bat, use, ev, grid_charge=r.random() < 0.5)
        assert min(f.values()) >= 0
        assert abs(f["zon_huis"] + f["zon_bat"] + f["zon_net"] + f["zon_auto"] - sol) <= 4
        assert abs(f["net_huis"] + f["net_bat"] + f["net_auto"] - max(net, 0)) <= 4
        assert abs(f["bat_huis"] + f["bat_net"] + f["bat_auto"] - max(-bat, 0)) <= 4
        assert abs(f["zon_huis"] + f["net_huis"] + f["bat_huis"] - use) <= 4


def test_flows_without_a_measurement():
    assert live.flows(None, 0, 0, 0) is None and live.flows(0, 0, None, 0) is None
    assert live.flows(500, None, 0, 500)["net_huis"] == 500


def test_remaining():
    assert live.remaining(-1000, 5, 10) == {"soort": "ontladen", "min": 300, "kwh": 5}
    assert live.remaining(2000, 3, 10) == {"soort": "laden", "min": 210, "kwh": 7}  # while charging: what still fits
    assert live.remaining(500, 10.2, 10)["kwh"] == 0
    assert live.remaining(20, 5, 10)["soort"] == "rust" and live.remaining(None, 5, 10) is None and live.remaining(-500, None, 10) is None


def test_what_hbc_does():
    assert live.hbc_mode("Self-consumption", None) == "nom"
    assert live.hbc_mode("Dynamic", "Self-consumption") == "nom" and live.hbc_mode("Dynamic", "Charge") == "laden_net"
    assert live.hbc_mode("Dynamic", None) is None and live.hbc_mode(None, "Charge") is None
    assert live.hbc_mode("Something new", None) == "rust"  # not counted as keeping the meter at 0


def _coordinator(power, soc, strategy="Self-consumption", kind=None, modes=None, solar="sol", ev=""):
    """The methods of the Meters window in coordinator.py itself, without Home Assistant."""
    tree = ast.parse(open(os.path.join(SRC, "coordinator.py"), encoding="utf-8").read())
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "BatterijplanCoordinator")
    names = ("_hbc_mode_now", "_live_sample", "_charge_live", "_netkant_w", "_battery_grid_w", "_battery_sign")
    fns = [n for n in cls.body if isinstance(n, ast.FunctionDef) and n.name in names]
    for f in fns:
        f.decorator_list = []
    head = [ast.ImportFrom("__future__", [ast.alias(name="annotations")], 0, lineno=1, col_offset=0)]
    ns = {"live": live, "plan": plan, "steering": steering, "time": time, "HBC_STRATEGY": "strategy", "HBC_COUNT": "count", "CONF_CAPACITY": "cap", "CONF_SENSOR_SOLAR": "sol", "CONF_SENSOR_EV": "ev", "CONF_BATTERY_INVERT": "inv", "CONF_SENSOR_BATTERY": "bat", "re": re}
    exec(compile(ast.fix_missing_locations(ast.Module(head + fns, [])), "coordinator", "exec"), ns)
    numbers = {"count": len(soc), **{f"sensor.marstek_m{i}_battery_state_of_charge": v for i, v in enumerate(soc, 1) if v is not None}}
    q = int(time.time() // 900) * 900
    c = NS(settings={"cap": 5.0}, setting_text={"sol": solar, "ev": ev}.get, live_hist=live.History(), dc_hist=live.History(), _live_view={"state": None}, _live_view_t=0.0, _live_kind=None,
           plan_result={"punten": [[q, 0, kind]] if kind is not None else []}, _float=lambda e, d=0.0: numbers.get(e, d), _state=lambda e: {"strategy": strategy, **(modes or {})}.get(e),
           _net_w=lambda: power.get("net"), _battery_w=lambda: power.get("bat"), _power_w=power.get)
    for n in names:
        setattr(c, n, ns[n].__get__(c))
    return c


def test_sample_signs_house_and_car():
    c = _coordinator({"net": 100.0, "bat": 900.0, "sol": 500.0, "ev": 300.0}, [60], ev="ev")  # battery + = discharge in the settings, - in the window
    c._live_sample(1000.0)
    v = c._live_view
    assert v["batterij_w"] == -900 and v["huis_w"] == 1200 and v["state"] == 1500 and v["ev_w"] == 300 and v["heeft_ev"] and v["heeft_zon"]
    assert v["eenheden"] == [{"id": "m1", "nr": 1, "soc": 60, "bruikbaar_kwh": 5.0, "nu_kwh": v["rest"]["kwh"], "rust": False}] and v["rest"]["soort"] == "ontladen"
    assert sum(v["stroom"].values()) == 1500 and v["historie"][-1][12] == "nom"


def test_figures_at_most_every_five_seconds():
    c = _coordinator({"net": 100.0, "bat": 0.0}, [60], solar="")
    c._live_sample(1000.0)
    first = c._live_view
    c._live_sample(1003.0)
    assert c._live_view is first
    c._live_sample(1005.0)
    assert c._live_view is not first and c._live_view["zon_w"] is None and not c._live_view["heeft_zon"]


def test_without_a_value_nothing_is_shown():
    for p in ({"bat": 0.0}, {"net": 5.0}):
        c = _coordinator(p, [60])
        c._live_sample(1000.0)
        assert c._live_view == {"state": None} and not c.live_hist.rows()


def test_more_batteries_have_no_power_of_their_own():
    c = _coordinator({"net": 0.0, "bat": 900.0, "sol": 0.0}, [60, None])
    c._live_sample(1000.0)
    u = c._live_view["eenheden"]
    assert [x["rust"] for x in u] == [None, None] and u[1]["soc"] is None and u[1]["nu_kwh"] is None and u[0]["bruikbaar_kwh"] == 2.5
    assert c._live_view["rest"] is None and c._live_view["historie"][-1][6] == []


def test_zero_grid_counts_only_when_hbc_can_do_it():
    assert _coordinator({}, [60])._hbc_mode_now(50) == "nom"
    assert _coordinator({}, [10])._hbc_mode_now(50) == "leeg" and _coordinator({}, [10])._hbc_mode_now(-50) == "nom"
    assert _coordinator({}, [100])._hbc_mode_now(-50) == "vol" and _coordinator({}, [100])._hbc_mode_now(50) == "nom"
    modes = {steering.HBC_SELECTS["duur"]: "Self-consumption", steering.HBC_SELECTS["goedkoop"]: "Charge", steering.HBC_SELECTS["gewoon"]: "Standby / peak shave"}
    assert [_coordinator({}, [60], "Dynamic", k, modes)._hbc_mode_now(50) for k in (1, -1, 0, None)] == ["nom", "laden_net", "vasthouden", None]
