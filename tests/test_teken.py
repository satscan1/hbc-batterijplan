"""Offline tests: the battery sensor measures the wrong way round (teken.py) and the switch that reverses it."""
import ast
import os
import re
import sys
from types import SimpleNamespace as NS

SRC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
sys.path.insert(0, SRC)
import live  # noqa: E402
import teken  # noqa: E402

# evening, house 500 W, discharging 1500 W: the grid feeds 1000 W back; the sensor reports -1500 (wrong way round)
WRONG = dict(net=-1000.0, solar=0.0, battery=-1500.0)
RIGHT = dict(net=-1000.0, solar=0.0, battery=1500.0)


def run(c, seconds, t0=0, night=True, step=10, **w):
    for t in range(t0, t0 + seconds + 1, step):
        c.observe(float(t), night, w["net"], w["solar"], w["battery"])
    return c.warn


def test_wrong_sign_warns_after_ten_minutes():
    c = teken.SignCheck()
    assert not run(c, 590, **WRONG)
    assert run(c, 600, **WRONG)


def test_right_sign_never_warns():
    assert not run(teken.SignCheck(), 3600, **RIGHT)


def test_no_false_alarm_by_day():
    assert not run(teken.SignCheck(), 3600, night=False, **WRONG)


def test_no_false_alarm_slow_sensor():
    """One sensor lags after a jump: the sum is off for a while, then right again. Nine minutes is not enough, twice neither."""
    c = teken.SignCheck()
    run(c, 540, **WRONG)
    run(c, 10, t0=550, **RIGHT)
    assert not run(c, 540, t0=570, **WRONG)


def test_no_false_alarm_without_values():
    for missing in ("net", "solar", "battery"):
        assert not run(teken.SignCheck(), 3600, **{**WRONG, missing: None})
    # a value that drops out in between starts the ten minutes again, and so does a hole in the readings
    c = teken.SignCheck()
    run(c, 590, **WRONG)
    c.observe(600.0, True, -1000.0, None, -1500.0)
    assert not run(c, 590, t0=610, **WRONG)
    c = teken.SignCheck()
    c.observe(0.0, True, -1000.0, 0.0, -1500.0)
    assert not c.observe(900.0, True, -1000.0, 0.0, -1500.0)


def test_no_solar_sensor_and_solar_in_the_house():
    """No solar sensor counts as 0 (after sunset that is right): no alarm with a correct sign, also while charging."""
    assert not run(teken.SignCheck(), 3600, net=1800.0, solar=0.0, battery=-1500.0)
    # panels that are not measured but still deliver: reversed sign would not add up either, so no alarm
    assert not run(teken.SignCheck(), 3600, net=-2500.0, solar=0.0, battery=300.0)


def test_small_battery_power_or_small_deficit_is_ignored():
    assert not run(teken.SignCheck(), 3600, net=-60.0, solar=0.0, battery=-150.0)
    assert not run(teken.SignCheck(), 3600, net=330.0, solar=0.0, battery=-400.0)  # -70 W: within the margin


def test_warning_stays_until_proven_right():
    c = teken.SignCheck()
    assert run(c, 600, **WRONG)
    assert run(c, 3600, t0=610, net=2000.0, solar=0.0, battery=1500.0)      # "charging" says nothing about the sign
    assert run(c, 3600, t0=5000, net=400.0, solar=0.0, battery=0.0)          # idle: nothing to show either way
    assert not run(c, 600, t0=10000, **RIGHT)                                # now the sum can only be right this way


def _coordinator(settings, states):
    """The sign methods of coordinator.py itself, without Home Assistant."""
    tree = ast.parse(open(os.path.join(SRC, "coordinator.py"), encoding="utf-8").read())
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "BatterijplanCoordinator")
    names = ("_battery_sign", "_battery_w", "_netkant_w", "_battery_grid_w", "_consumption", "_net_w", "_sign_step")
    fns = [n for n in cls.body if isinstance(n, ast.FunctionDef) and n.name in names]
    head = [ast.ImportFrom("__future__", [ast.alias(name="annotations")], 0, lineno=1, col_offset=0)]
    ns = {"CONF_BATTERY_INVERT": "inv", "CONF_SENSOR_NET": "net", "CONF_SENSOR_BATTERY": "bat", "CONF_SENSOR_SOLAR": "sol",
          "CONF_SENSOR_EV": "ev", "re": re, "live": live, "HBC_COUNT": "count"}
    exec(compile(ast.fix_missing_locations(ast.Module(head + fns, [])), "coordinator", "exec"), ns)
    c = NS(settings=settings, setting_text=lambda k: k, _has_value=lambda e: e in states,
           _float=lambda e, d=0.0: states.get(e, d), _power_w=states.get)
    for n in names:
        setattr(c, n, ns[n].__get__(c))
    return c


def _evening(states, sun="below_horizon", solar_id="sol", seconds=600):
    """Ten minutes through ``_sign_step`` of the coordinator itself; True when it warns."""
    c = _coordinator({}, {k: v for k, v in states.items() if v is not None})
    c.setting_text = lambda k: solar_id if k == "sol" else k
    c.hass = NS(states=NS(get=lambda e: NS(state=sun) if e == "sun.sun" else None))
    c.sign_check, c.sent = teken.SignCheck(), []
    c._build_data, c.async_set_updated_data = dict, c.sent.append
    for t in range(0, seconds + 1, 10):
        c._sign_step(float(t))
    assert len(c.sent) == int(c.sign_check.warn)
    return c.sign_check.warn


def test_solar_sensor_without_a_value_counts_as_zero_after_sunset():
    wrong = {"net": -1000.0, "bat": -1500.0}
    assert _evening({**wrong, "sol": None})                          # inverter off at night
    assert _evening({**wrong, "sol": 0.0}) and _evening(wrong, solar_id="")  # value 0, and no solar sensor filled in: the same
    assert not _evening({**wrong, "sol": None}, seconds=590)
    assert not _evening({**wrong, "sol": None}, sun="above_horizon", seconds=3600)
    assert not _evening({"net": -1000.0, "bat": 1500.0, "sol": None}, seconds=3600)  # right sign
    assert not _evening({**wrong, "sol": 2600.0}, seconds=3600)      # a real value still counts


def test_grid_and_battery_must_have_a_value():
    for missing in ("net", "bat"):
        assert not _evening({"net": -1000.0, "bat": -1500.0, "sol": None, missing: None}, seconds=3600)


def test_solar_without_a_value_is_zero_only_in_the_sign_check():
    src = open(os.path.join(SRC, "coordinator.py"), encoding="utf-8").read()
    assert src.count("(self._power_w(solar_id) or 0.0)") == 1
    c = _coordinator({}, {"net": 1000.0, "bat": 300.0})
    assert c._power_w("sol") is None  # everywhere else it stays "no value"


def test_switch_reverses_every_use_of_the_battery_sensor():
    states = {"net": 1000.0, "bat": -300.0, "sol": 100.0}
    off, on = _coordinator({}, states), _coordinator({"inv": True}, states)
    assert off._battery_w() == -300.0 and on._battery_w() == 300.0
    assert off._consumption() == 800.0 and on._consumption() == 1400.0
    src = open(os.path.join(SRC, "coordinator.py"), encoding="utf-8").read()
    assert src.count("_power_w(self.setting_text(CONF_SENSOR_BATTERY))") == 1  # only inside _battery_w
    assert src.count("_float(bat)") == src.count("_battery_sign() * self._float(bat)") == 1


if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"):
            v()
            print("ok", k)
