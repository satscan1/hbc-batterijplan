"""Offline tests: the switch Follow the colours of Home Assistant. Off at first, kept over a restart, only for the screen."""
import ast
import asyncio
import json
import os

CC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
KEY = "batterijplan_volg_ha_kleuren"


def _src(name):
    return open(os.path.join(CC, name), encoding="utf-8").read()


class _Entity:
    last = None
    written = 0

    def __init__(self, coordinator, key):
        self.key = key

    async def async_added_to_hass(self):
        pass

    async def async_get_last_state(self):
        return self.last

    def async_write_ha_state(self):
        self.written += 1


def _switch(last=None):
    tree = ast.parse(_src("switch.py"))
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "ColorsSwitch")
    ns = {"BatterijplanEntity": _Entity, "SwitchEntity": type("S", (), {}), "RestoreEntity": type("R", (), {}), "STATE_ON": "on", "SWITCH_COLORS": KEY, "Any": object}
    exec(compile(ast.Module([cls], []), "switch.py", "exec"), ns)  # the class itself, without Home Assistant
    s = ns["ColorsSwitch"](None)
    s.last = None if last is None else type("State", (), {"state": last})()
    return s


def test_off_at_first_and_kept_over_a_restart():
    for last, want in ((None, False), ("off", False), ("unavailable", False), ("on", True)):
        s = _switch(last)
        assert s._attr_is_on is False
        asyncio.run(s.async_added_to_hass())
        assert s._attr_is_on is want, last


def test_a_tap_works_at_once():
    s = _switch()
    asyncio.run(s.async_turn_on())
    assert s._attr_is_on is True and s.written == 1
    asyncio.run(s.async_turn_off())
    assert s._attr_is_on is False and s.written == 2


def test_name_in_every_language_and_not_in_the_plan():
    for f in ("strings.json", "translations/en.json", "translations/nl.json", "translations/de.json"):
        assert json.loads(_src(f))["entity"]["switch"][KEY]["name"], f
    assert "ColorsSwitch(c)" in _src("switch.py") and f'SWITCH_COLORS = "{KEY}"' in _src("const.py")
    for f in ("plan.py", "coordinator.py", "steering.py"):
        assert "SWITCH_COLORS" not in _src(f) and KEY not in _src(f), f
