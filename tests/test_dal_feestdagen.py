"""Offline tests: separate switches for weekend and public holidays (off-peak), and what happens to existing users."""
import ast
import asyncio
import os
import sys
from datetime import datetime
from types import SimpleNamespace as NS
from zoneinfo import ZoneInfo

SRC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
sys.path.insert(0, SRC)
import const  # noqa: E402
import daluren  # noqa: E402

AMS = ZoneInfo("Europe/Amsterdam")
W, H = const.CONF_WEEKEND, const.CONF_HOLIDAYS


def _migrate(entry, country):
    """Run async_migrate_entry from __init__.py itself, without Home Assistant."""
    tree = ast.parse(open(os.path.join(SRC, "__init__.py"), encoding="utf-8").read())
    fn = next(n for n in tree.body if isinstance(n, ast.AsyncFunctionDef) and n.name == "async_migrate_entry")
    ns = {"pin_off_peak": const.pin_off_peak, "pin_contract": const.pin_contract, "HomeAssistant": object, "BatterijplanConfigEntry": object}
    mod = ast.fix_missing_locations(ast.Module([ast.ImportFrom("__future__", [ast.alias(name="annotations")], 0, lineno=1, col_offset=0), fn], []))
    exec(compile(mod, "init", "exec"), ns)

    def update(e, **kw):
        e.__dict__.update(kw)

    hass = NS(config=NS(country=country), config_entries=NS(async_update_entry=update))
    assert asyncio.run(ns["async_migrate_entry"](hass, entry))
    return entry


def test_existing_users_keep_what_applies_now():
    for country, never in (("NL", True), ("BE", False), ("DE", False)):
        for stored, want in ((True, True), (False, False), (None, never)):
            for data, options in (({W: stored}, {}), ({}, {W: stored, "marge": 0.4}), ({W: None}, {} if stored is None else {W: stored})):
                e = _migrate(NS(version=1, minor_version=1, data=data, options=options), country)
                assert (e.options[W], e.options[H]) == (want, want), (country, stored, e.options)
                assert e.options.get("marge") == options.get("marge") and e.minor_version == 3


def test_second_start_changes_nothing():
    e = _migrate(NS(version=1, minor_version=1, data={}, options={}), "BE")
    e.options = {W: True, H: False}  # the user switched the weekend on afterwards
    _migrate(e, "NL")
    assert e.options == {W: True, H: False}
    assert const.pin_off_peak({}, e.options, "NL") == e.options


def test_new_installs_get_the_country_default():
    assert (daluren.default_weekend("nl"), daluren.default_holidays("nl")) == (True, True)
    assert (daluren.default_weekend("be"), daluren.default_holidays("be")) == (True, False)
    assert (daluren.default_weekend("de"), daluren.default_holidays("de")) == (False, False)
    assert const.DEFAULTS[W] is None and const.DEFAULTS[H] is None
    flow = open(os.path.join(SRC, "config_flow.py"), encoding="utf-8").read()
    assert "MINOR_VERSION = 3" in flow  # a new entry is 1.3 and is never pinned
    e = _migrate(NS(version=1, minor_version=3, data={}, options={}), "BE")
    assert e.options == {}


def test_each_switch_rules_its_own_days():
    def dal(mo, d, weekend, holidays, country="be"):
        return daluren.is_dal(datetime(2026, mo, d, 12, tzinfo=AMS), country, 22, 7, weekend, holidays)

    saturday, holiday, monday = (11, 21), (11, 11), (11, 16)  # 11 November 2026 is a Wednesday
    for weekend in (True, False):
        for holidays in (True, False):
            assert dal(*saturday, weekend, holidays) is weekend
            assert dal(*holiday, weekend, holidays) is holidays
            assert dal(*monday, weekend, holidays) is False
    assert dal(12, 26, True, False, "nl") and dal(12, 26, False, True, "nl")  # Boxing Day on a Saturday: either switch
    assert not dal(12, 26, False, False, "nl")


if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"):
            v()
            print("ok", k)
