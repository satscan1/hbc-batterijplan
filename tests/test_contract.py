"""Offline tests for the contract part taken over from Batterijplan Pro: existing users keep their prices, new installations, suppliers, 2027 and back to standard."""
import importlib
import itertools
import json
import os
import sys
import types
from datetime import date, datetime
from types import SimpleNamespace as NS
from zoneinfo import ZoneInfo

SRC = os.path.join(os.path.dirname(__file__), "..", "custom_components", "batterijplan")
_pkg = types.ModuleType("bpcontract")
_pkg.__path__ = [SRC]
sys.modules["bpcontract"] = _pkg
C = importlib.import_module("bpcontract.const")
P = importlib.import_module("bpcontract.prices")
L = importlib.import_module("bpcontract.leveranciers")
K = importlib.import_module("bpcontract.contractprijs")

AMS = ZoneInfo("Europe/Amsterdam")


class Model(K.ContractPrices):
    own_sell, own_sell_state = {}, ""

    def __init__(self, options, country="NL", today=date(2026, 12, 27), solar_kwh=0.0):
        self.settings = {**C.DEFAULTS, **options}
        self.contract = self.settings[C.CONF_CONTRACT_TYPE]
        self.hass = NS(config=NS(country=country, time_zone="Europe/Amsterdam", latitude=52.0, longitude=5.0))
        self.export = NS(since=lambda *_a: solar_kwh, salder_ruimte=lambda *_a: 0.0)
        self._day = today

    def _today(self):
        return self._day

    def _is_dal(self, _ts):
        return False

    def at(self, dt, raw, solar=False):
        buy, sell, sun = P.prices_split(self.price_model(), P.quarter_start(dt.timestamp()), raw, solar)
        return float(buy), float(sun if solar else sell)


def _old(o, country, raw, hour, solar):
    """The price rules of 2.0 before this change (EUR/kWh)."""
    d = {**C.DEFAULTS, **o}
    all_in, vat = d["hbc_prijzen"] == "all-in", d["btw"] / 100
    buy = raw if all_in else (raw + d["opslag"]) * (1 + vat)
    sell = raw + d["teruglever_toeslag"]
    if (solar or d["bonus_van"] <= hour < d["bonus_tot"]) and sell > 0:
        sell *= 1 + d["teruglever_bonus"] / 100
    return buy, (d["teruglever_vast"] if country == "DE" else sell)


def test_existing_users_keep_the_same_price_per_quarter():
    n = 0
    for country, basis, fee, bonus, raw, day in itertools.product(
            ("NL", "BE", "DE"), ("kaal", "all-in"), (0.0, 0.02, 0.1116), (0.0, 10.0), (-0.05, 0.0, 0.0889, 0.31), (date(2026, 12, 30), date(2027, 1, 4))):
        o = C.pin_contract({"opslag": fee, "hbc_prijzen": basis, "teruglever_bonus": bonus})
        m = Model(o, country, day)
        for hour, solar in itertools.product((3, 8, 12, 17), (False, True)):
            new = m.at(datetime(day.year, day.month, day.day, hour, 0, tzinfo=AMS), raw, solar)
            old = _old(o, country, raw, hour, solar)
            assert abs(new[0] - old[0]) < 1e-9, (country, basis, fee, raw, hour, new, old)
            if basis == "kaal":  # with all-in prices the feed-in price follows Batterijplan Pro
                assert abs(new[1] - old[1]) < 1e-9, (country, basis, fee, raw, hour, solar, new, old)
            n += 1
    assert n == 3 * 2 * 3 * 2 * 4 * 2 * 8


def test_migration_changes_nothing_but_the_german_rule():
    o = {"opslag": 0.0316, "btw": 21.0, "nacht_van": 22, "vlaanderen": True}
    assert C.pin_contract(o) == {**o, C.CONF_EEG_NO_NEGATIVE: False}
    assert C.pin_contract({C.CONF_EEG_NO_NEGATIVE: True})[C.CONF_EEG_NO_NEGATIVE] is True  # once chosen, it stays
    assert C.DEFAULTS[C.CONF_ENERGY_TAX] == 0.0 and C.DEFAULTS[C.CONF_SUPPLIER] == ""


def test_a_default_nobody_filled_in_is_not_stored():
    s = {**C.DEFAULTS, "opslag": 0.03}
    out = K.to_store(s, {"contract_soort"}, {"opslag"})
    assert "opslag" in out and "contract_soort" in out and "marge" in out
    assert C.CONF_FEED_BASIS not in out and "teruglever_toeslag" not in out


def _tax(country, year):
    return C.energy_tax_table(country)[year]


def test_choosing_a_supplier_makes_the_energy_tax_follow_the_table_and_counts_nothing_twice():
    tax = _tax("nl", 2026)
    old = {**C.DEFAULTS, "opslag": 0.12}
    new = K.with_supplier(old, {C.CONF_SUPPLIER: "Zonneplan"}, "2026-12-27", "NL")
    assert new[C.CONF_ENERGY_TAX] is None and abs(new["opslag"] - (0.12 - tax)) < 1e-9 and new[C.CONF_PROFILE_DAY] == "2026-12-27"
    t = datetime(2026, 12, 27, 12, tzinfo=AMS)
    assert abs(Model(old).at(t, 0.0889)[0] - Model({**old, **new}).at(t, 0.0889)[0]) < 1e-9
    small = K.with_supplier({**C.DEFAULTS, "opslag": 0.02}, {C.CONF_SUPPLIER: "Zonneplan"}, "2026-12-27", "NL")
    assert small[C.CONF_ENERGY_TAX] is None and "opslag" not in small  # less than the tax: it was the purchase fee only
    none = K.with_supplier(old, {C.CONF_SUPPLIER: ""}, "2026-12-27", "NL")
    assert C.CONF_ENERGY_TAX not in none and "opslag" not in none
    own = K.with_supplier({**old, C.CONF_ENERGY_TAX: 0.05}, {C.CONF_SUPPLIER: "Zonneplan"}, "2026-12-27", "NL")
    assert C.CONF_ENERGY_TAX not in own and "opslag" not in own  # an own amount stays


def test_the_energy_tax_follows_the_year_over_new_year():
    m = Model({C.CONF_ENERGY_TAX: None}, today=date(2026, 12, 31))
    a, b = (m.at(datetime(y, mo, d, 12, tzinfo=AMS), 0.10)[0] for y, mo, d in ((2026, 12, 31), (2027, 1, 1)))
    assert abs((a - b) - (_tax("nl", 2026) - _tax("nl", 2027)) * 1.21) < 1e-9


def test_every_supplier_profile_gives_a_price_in_2026_and_2027():
    for name, country in ((n, c) for c in ("nl", "be", "de") for n in L.names(c)):
        values = L.apply(name)
        assert values and all(k in C.DEFAULTS for k in values), name
        for day in (date(2026, 12, 30), date(2027, 1, 4)):
            s = {**C.DEFAULTS, **values, C.CONF_SUPPLIER: name, C.CONF_ENERGY_TAX: None}
            buy, sell = Model(s, country.upper(), day).at(datetime(day.year, day.month, day.day, 12, tzinfo=AMS), 0.0889, True)
            assert 0.05 < buy < 0.6 and -0.1 < sell < 0.4, (name, day, buy, sell)


def test_a_new_installation_starts_with_the_country():
    nl = K.for_new_install({"opslag": 0.0165}, "NL", 2026)
    assert nl[C.CONF_ENERGY_TAX] is None and nl["btw"] == 21.0 and nl["opslag"] == 0.0165 and "contract_soort" not in nl
    assert K.for_new_install({"opslag": _tax("nl", 2026) + 0.02}, "NL", 2026)[C.CONF_ENERGY_TAX] == 0.0  # the tax is in the amount already
    de = K.for_new_install({}, "DE", 2026)
    assert de["btw"] == 19.0 and de["teruglever_toeslag"] == 0.0 and de["teruglever_bonus"] == 0.0 and de[C.CONF_BONUS_ON] is False


def test_back_to_standard_takes_purchase_fee_and_energy_tax_together():
    s = {**C.DEFAULTS, "opslag": 0.12}
    want = {"opslag": 0.0, C.CONF_ENERGY_TAX: None}
    assert C.back_to_standard(s, ["opslag"], "NL") == want and C.back_to_standard(s, [C.CONF_ENERGY_TAX], "NL") == want
    try:
        C.back_to_standard(s, ["capaciteit"], "NL")
    except ValueError:
        pass
    else:
        raise AssertionError("only settings with a standard per country")


def test_the_window_only_names_entities_that_exist():
    """Every entity of the contract card has a name in the three languages, so it also exists as an entity."""
    import re
    card = open(os.path.join(SRC, "frontend", "batterijplan-contract-card.js"), encoding="utf-8").read()
    card = "\n".join(line.split("  // ")[0] for line in card.splitlines())  # without the remarks
    used = set(re.findall(r"\b(number|select|switch|text|button|date)\.(batterijplan_[a-z0-9_]+)", card))
    assert len(used) > 40 and "batterijplan_pro" not in card
    code = "".join(open(os.path.join(SRC, f"{p}.py"), encoding="utf-8").read() for p in ("number", "select", "switch", "text", "date"))
    for platform, key in used:
        if platform == "button":
            assert key.removeprefix("batterijplan_").removesuffix("_automatisch") in C.LAND_KEYS, key
        else:
            assert f'"{key}"' in code or key.removeprefix("batterijplan_") in C.DEFAULTS, f"{platform}.{key}"
    for lang in ("nl", "en", "de"):
        ent = json.load(open(os.path.join(SRC, "translations", f"{lang}.json"), encoding="utf-8"))["entity"]
        assert ent["button"]["batterijplan_opslag_automatisch"]["name"]


if __name__ == "__main__":
    for _n, _f in list(globals().items()):
        if _n.startswith("test_"):
            _f()
            print("ok", _n)
