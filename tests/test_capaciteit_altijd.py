"""Offline tests: Capacity is no longer an experiment. Always on, also for who had switched it off; the measured days are kept."""
import ast
import asyncio
import json
import os
import re

CC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
OLD = "batterijplan_experiment_capaciteit"


def _src(name):
    return open(os.path.join(CC, name), encoding="utf-8").read()


def test_the_switch_is_gone_and_cleaned_up():
    tree = ast.parse(_src("const.py"))
    old = next(ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "OBSOLETE_ENTITIES")
    assert ("switch", OLD) in old and ("select", "batterijplan_land") in old and ("switch", "batterijplan_proefmodus") in old
    assert "CapacitySwitch" not in _src("switch.py")
    for name in ("switch.py", "coordinator.py", "sensor.py"):
        assert OLD not in _src(name) and "SWITCH_CAPACITY" not in _src(name)


def test_what_was_stored_as_off_does_not_stop_it():
    assert "cap_on" not in _src("coordinator.py")
    assert re.search(r'"capaciteit": \{\*\*self\.cap_advice, "aan": True\}', _src("coordinator.py"))


def test_a_new_day_is_measured_and_the_stored_days_stay():
    """The method itself, without Home Assistant, on a coordinator that was switched off before the update."""
    from datetime import date, datetime
    from functools import partial
    from types import SimpleNamespace as NS
    tree = ast.parse(_src("coordinator.py"))
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "BatterijplanCoordinator")
    fn = next(n for n in cls.body if isinstance(n, ast.AsyncFunctionDef) and n.name == "async_calc_capacity")
    src = ast.unparse(fn).replace("from . import capacity", "")
    done = {"net": {}, "v": 9}

    async def job(f):
        return f()

    cap = NS(REC_VERSION=1, build_records=lambda _b, _s, todo, *_a: {d.isoformat(): dict(done) for d in todo})
    env = {"capacity": cap, "partial": partial, "dt_util": NS(now=lambda: datetime(2026, 12, 27, 0, 10)), "CONF_CAPACITY": "c", "HBC_DELTA": "d",
           "HBC_SETTINGS": {"cheapest": ("a",), "expensive": ("b",)}, "advisor": NS(complete_days=lambda *_a: [date(2026, 12, 25), date(2026, 12, 26)]), "_LOGGER": NS(warning=print, exception=print, debug=print)}
    exec(compile(src, "coordinator.py", "exec"), env)
    stored = {"2026-12-25": dict(done, own=1)}
    c = NS(cap_on=False, _cap_busy=False, hist={}, cap_days=dict(stored), settings={"c": 10}, hass=NS(async_add_executor_job=job), _tz=lambda: None, _helper=lambda _e: (5.0, None), _float=lambda *_a: 5.0,
           _plan_input=lambda: None, _cstore=NS(async_delay_save=lambda *_a: None), _refresh_cap=lambda: None, async_set_updated_data=lambda _d: None, _build_data=lambda: None)
    asyncio.run(env["async_calc_capacity"](c))
    assert sorted(c.cap_days) == ["2026-12-25", "2026-12-26"] and c.cap_days["2026-12-25"] == stored["2026-12-25"]


def test_names():
    want = {"strings.json": "Capacity advice", "translations/en.json": "Capacity advice", "translations/nl.json": "Capaciteitsadvies", "translations/de.json": "Kapazitätsempfehlung"}
    for f, name in want.items():
        e = json.loads(_src(f))["entity"]
        assert e["sensor"]["batterijplan_capaciteitsadvies"]["name"] == name, f
        assert OLD not in e["switch"], f


def test_not_on_a_dashboard():
    for f in ("", ".nl", ".de"):
        s = _src(f"dashboard/batterijplan_dashboard{f}.yaml")
        assert "xperiment" not in s and "custom:batterijplan-capaciteit" in s
