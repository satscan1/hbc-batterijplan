"""Offline tests: the losses of the inverter do not count as house use. The batteries of HBC are taken at the grid side (ac_power, with the sign of
battery_power) for the house use, the flows of the Meters window and the value at a Fixed contract; anything unusable leaves the figure as it was."""
import ast
import os
import re
import sys
from types import SimpleNamespace as NS

SRC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
sys.path.insert(0, SRC)
import live  # noqa: E402
import peak  # noqa: E402
import plan  # noqa: E402

TOTAL = "sensor.house_total_battery_power"
NAMES = ("_battery_sign", "_battery_w", "_netkant_w", "_battery_grid_w", "_consumption", "_net_w", "_quarter_observe", "_live_sample")


def _units(*pairs):
    """States of HBC: per battery (battery_power, ac_power); None = no value."""
    out = {"count": float(len(pairs)), TOTAL: float(sum(dc or 0 for dc, _ in pairs))}
    for i, (dc, ac) in enumerate(pairs, 1):
        for name, v in (("battery_power", dc), ("ac_power", ac)):
            if v is not None:
                out[f"sensor.marstek_m{i}_{name}"] = float(v)
    return out


def _coordinator(states, bat=TOTAL, invert=False):
    tree = ast.parse(open(os.path.join(SRC, "coordinator.py"), encoding="utf-8").read())
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "BatterijplanCoordinator")
    fns = [n for n in cls.body if isinstance(n, ast.FunctionDef) and n.name in NAMES]
    head = [ast.ImportFrom("__future__", [ast.alias(name="annotations")], 0, lineno=1, col_offset=0)]
    ns = {"CONF_BATTERY_INVERT": "inv", "CONF_SENSOR_NET": "net", "CONF_SENSOR_BATTERY": "bat", "CONF_SENSOR_SOLAR": "sol", "CONF_SENSOR_EV": "ev",
          "CONF_CAPACITY": "cap", "HBC_COUNT": "count", "CONTRACT_DYNAMIC": "dynamisch", "re": re, "live": live, "plan": plan, "peak": peak}
    exec(compile(ast.fix_missing_locations(ast.Module(head + fns, [])), "coordinator", "exec"), ns)
    ids = {"net": "net", "bat": bat, "sol": "", "ev": ""}
    c = NS(settings={"inv": invert, "cap": 10.0}, setting_text=ids.get, _has_value=lambda e: e in states, _float=lambda e, d=0.0: states.get(e, d),
           _power_w=states.get, live_hist=live.History(), dc_hist=live.History(), _hbc_mode_now=lambda net: "nom", _live_view={"state": None}, _live_view_t=0.0)
    for n in NAMES:
        setattr(c, n, ns[n].__get__(c))
    return c


def test_charging_and_discharging():
    # house 500 W; charging takes 1100 W from the grid side for 1000 W into the battery
    c = _coordinator({"net": 1600.0, **_units((-1000, 1100))})
    assert c._consumption() == 500 and c._battery_grid_w() == -1100 and c._battery_w() == -1000
    # discharging: 1000 W out of the battery, 900 W arrives; the sign of ac_power itself does not matter
    for ac in (900, -900):
        assert _coordinator({"net": -400.0, **_units((1000, ac))})._consumption() == 500


def test_two_batteries_opposite_ways():
    c = _coordinator({"net": 0.0, **_units((1000, 900), (-200, 230))})
    assert c._netkant_w() == 900 - 230 and c._consumption() == 670


def test_one_battery_sensor_of_hbc():
    c = _coordinator({"net": 0.0, **_units((1000, 900), (500, 450))}, bat="sensor.marstek_m2_battery_power")
    c2 = c._netkant_w()
    assert c2 == 450


def test_as_before_without_a_usable_ac_power():
    for states, bat in (({**_units((1000, None))}, TOTAL), ({**_units((1000, 900), (500, None))}, TOTAL), ({**_units((1000, 0))}, TOTAL),
                        ({**_units((1000, 900), (-150, 0))}, TOTAL), ({**_units((1000, 900)), "sensor.other": 1000.0}, "sensor.other"),
                        ({TOTAL: 1000.0, "count": 0.0}, TOTAL)):
        c = _coordinator({"net": 0.0, **states}, bat=bat)
        assert c._netkant_w() is None and c._battery_grid_w() == c._battery_w() and c._consumption() == states[bat], states
    # a resting battery really has about 0 W: that is no reason to give up
    assert _coordinator({"net": 0.0, **_units((1000, 900), (-60, 0))})._netkant_w() == 900


def test_switch_reverses_the_grid_side_too():
    c = _coordinator({"net": 1600.0, **_units((1000, 1100))}, invert=True)  # the sensor reports charging as +
    assert c._netkant_w() == -1100 and c._consumption() == 500


def test_value_of_a_quarter_at_a_fixed_contract():
    seen = []
    c = _coordinator({"net": 1600.0, **_units((-1000, 1100))})
    c._qs = NS(observe=lambda ts, vals: seen.append(vals) or [])
    assert c._quarter_observe(0.0) is False
    assert seen[0]["chg"] == 1100 and seen[0]["dis"] == 0 and seen[0]["nb"] == 500  # the grid without the battery is the house
    # one quarter: the charge costs what really came from the grid
    assert round(peak.energy_value(0, seen[0]["chg"] / 4000, 0.4, 0.30), 4) == -0.0825


def test_meters_window():
    c = _coordinator({"net": -400.0, "sensor.marstek_m1_battery_state_of_charge": 60.0, **_units((1000, 900))})
    c._live_sample(1000.0)
    v = c._live_view
    assert v["huis_w"] == 500 and v["batterij_w"] == -900 and v["stroom"]["bat_huis"] == 500 and v["stroom"]["bat_net"] == 400
    # the time until empty stays at the battery side: 1000 W, not 900
    lvl = v["rest"]["kwh"]
    assert v["rest"]["soort"] == "ontladen" and v["rest"] == live.remaining(-1000, lvl, 10.0)


if __name__ == "__main__":
    for k, f in list(globals().items()):
        if k.startswith("test_"):
            f()
            print("ok", k)
