"""Constants of the Batterijplan integration."""
from __future__ import annotations

DOMAIN = "batterijplan"
NAME = "Batterijplan"
VERSION = "2.5.0"

# settings (config entry options) and their defaults
CONF_CAPACITY = "capaciteit"
CONF_MARGIN = "marge"
CONF_STORAGE_FEE = "opslag"
CONF_VAT = "btw"
CONF_FEED_IN_FEE = "teruglever_toeslag"
CONF_FEED_IN_BONUS = "teruglever_bonus"
CONF_BONUS_FROM = "bonus_van"
CONF_BONUS_TO = "bonus_tot"
CONF_COUNTRY = "land"  # v1 / first dev builds only: the country is now taken from Home Assistant (see coordinator.real_country)
CONF_FEED_IN_FIXED = "teruglever_vast"
CONF_PRICES = "hbc_prijzen"
CONF_CONTRACT_START = "contract_start"
CONF_SENSOR_NET = "sensor_net"
CONF_SENSOR_SOLAR = "sensor_zon"
CONF_SENSOR_BATTERY = "sensor_batterij"
CONF_BATTERY_INVERT = "batterij_teken_omdraaien"  # the battery sensor reports charging as +: reverse it everywhere
CONF_SENSOR_EV = "sensor_ev"
CONF_SOLAR_TODAY = "sensor_zon_vandaag"
CONF_SOLAR_TOMORROW = "sensor_zon_morgen"
# 2.0.0-dev1: kind of contract (independent of the country), Flemish capacity tariff, trial mode
CONF_CONTRACT_TYPE = "contract_soort"
CONF_PRICE_FIXED = "prijs_vast"
CONF_PRICE_DAY = "prijs_dag"
CONF_PRICE_NIGHT = "prijs_nacht"
CONF_CAP_TARIFF = "capaciteitstarief"
CONF_OWN_LIMIT = "eigen_grens_w"
CONF_FLANDERS = "vlaanderen"  # switch: Flemish capacity tariff (quarter calculation, monthly peak, own limit, kW display); default off
CONF_TRIAL = "proefmodus_be"  # removed in 2.0.0-dev1 (Flanders on in NL does the same); only used by the migration
CONF_TARIFF = "tarief"  # Fixed contract: single rate (enkel) or dual rate (dubbel: normal / off-peak)
CONF_FEED_IN_PRICE = "terugleverprijs_vast"  # EUR/kWh paid for feed-in under a Fixed contract (HBC has no such helper)
CONF_NIGHT_FROM = "nacht_van"  # Day/night contract: night hours [from, to) for charging
CONF_NIGHT_TO = "nacht_tot"
CONF_WEEKEND = "dal_weekend"  # Day/night: Saturday and Sunday off-peak all day (None = country default: NL and BE on)
CONF_HOLIDAYS = "dal_feestdagen"  # Day/night: public holidays off-peak all day (None = country default: NL on)

# the contract part taken over from Batterijplan Pro (klus 5b): every value is neutral at its default, so an existing installation keeps its prices
CONF_PRICE_COUNTRY = "prijs_land"  # the country the prices and the off-peak hours follow ("auto" = that of Home Assistant)
CONF_SUPPLIER = "leverancier"
CONF_PROFILE_DAY = "profiel_dag"  # the day (ISO) the supplier was chosen: from 1-1-2027 its new values count (leveranciers.nog)
CONF_FIXED_KIND = "vast_soort"  # fixed contract: "vast" (one price for the term) or "variabel" (the supplier changes it per period; calculated the same)
CONF_ENERGY_TAX = "energiebelasting"  # EUR/kWh excl. VAT; None = the amount of the year from the table below. 0.0 for who had it in the purchase fee
CONF_PRICE_FACTOR = "marktprijs_factor"
CONF_PRICE_FACTOR_FEED = "marktprijs_factor_terug"
CONF_FEED_IN_MARKUP = "teruglever_opslag_pct"
CONF_BONUS_AUTO = "bonus_auto"
CONF_FEED_FOLLOWS = "teruglever_volgt_beurs"  # fixed contract: the feed-in price follows the market
CONF_FEED_FACTOR = "teruglever_factor"
CONF_FEED_ADD_CT = "teruglever_opslag_ct"  # ct/kWh
CONF_FEED_BASIS = "teruglever_basis"
CONF_FEED_MONTHLY = "teruglever_maandindex"
CONF_FEE_TIER_KWH = "toeslag_trap_kwh"
CONF_FEE_ABOVE = "toeslag_boven"
CONF_BONUS_ON = "bonus_aan"
CONF_BONUS_POSITIVE = "bonus_alleen_positief"
CONF_BONUS_CAP_KWH = "bonus_max_kwh"
CONF_BONUS_YEAR = "bonus_jaar"
CONF_BONUS_CAP_PRICE = "bonus_max_basis"
CONF_BONUS_BATTERY = "bonus_ook_batterij"
CONF_FLOOR_ON = "teruglever_bodem_aan"
CONF_FLOOR = "teruglever_bodem"
CONF_EEG_NO_NEGATIVE = "eeg_geen_bij_negatief"
CONF_FEED_START_KWH = "teruglever_beginstand_kwh"
CONF_NET_ON = "nettarief_aan"
CONF_NET_HIGH = "nettarief_hoog"
CONF_NET_LOW = "nettarief_laag"
CONF_NET_FROM = "nettarief_van"
CONF_NET_TO = "nettarief_tot"
CONF_FIXED_FEE = "vaste_kosten_maand"  # EUR a month, only kept with the contract
CONF_OWN_SELL = "eigen_prijs_teruglever"  # optional own sensor with the feed-in prices ahead (all-in)
CONF_SHOW_ALL = "alles_tonen"

COUNTRY_NL = "nl"
COUNTRY_DE = "de"
COUNTRY_BE = "be"  # Flanders
COUNTRIES = [COUNTRY_NL, COUNTRY_DE, COUNTRY_BE]

CONTRACT_FIXED = "vast"
CONTRACT_DAYNIGHT = "dag_nacht"
CONTRACT_DYNAMIC = "dynamisch"
CONTRACTS = [CONTRACT_FIXED, CONTRACT_DYNAMIC]  # what the user chooses; Fixed + dual rate is CONTRACT_DAYNIGHT inside
TARIFF_SINGLE = "enkel"
TARIFF_DUAL = "dubbel"
TARIFFS = [TARIFF_SINGLE, TARIFF_DUAL]

PRICES_RAW = "kaal"
PRICES_ALL_IN = "all-in"
PRICES_INCL = "incl"
PRICE_BASIS = {PRICES_RAW: "excl", PRICES_INCL: "incl", PRICES_ALL_IN: "all-in"}  # setting "Prices from HBC" -> the basis of the price model (prices.py)

COUNTRY_AUTO = "auto"
PRICE_COUNTRIES = ("nl", "be", "de", "at", "fr", "es", "fi")  # the countries with the euro whose VAT is known
VAT_BY_COUNTRY: dict[str, float] = {"nl": 21.0, "be": 6.0, "de": 19.0, "at": 20.0, "fr": 20.0, "es": 21.0, "fi": 25.5}
DAL_AUTO = "auto"
DAL_OPTIONS = [DAL_AUTO, *(f"{h:02d}" for h in range(24))]
FIXED_KINDS = ["vast", "variabel"]
FEED_BASES = ["automatisch", "markt", "markt_opslag", "vast", "maandindex", "afname_zonder_eb"]
SALDEREN_TOT = "2026-12-31"  # NL: the last day of saldering (the energy tax back on feed-in up to the own consumption); from 1-1-2027 never
BONUS_YEARS = ["kalender", "contract"]
_ENERGY_TAX: dict[str, dict[int, float]] = {  # EUR/kWh excl. VAT
    "nl": {2026: 0.09161, 2027: 0.08802},
    "be": {2026: 0.0422, 2027: 0.0392},
    "de": {2026: 0.04996, 2027: 0.03721},  # the electricity tax plus the three levies
    "at": {2026: 0.001, 2027: 0.015},
}

DEFAULTS: dict[str, object] = {
    CONF_CAPACITY: 0.0,
    CONF_MARGIN: 0.3,
    CONF_STORAGE_FEE: 0.0,
    CONF_VAT: 21.0,
    CONF_FEED_IN_FEE: 0.02,
    CONF_FEED_IN_BONUS: 10.0,
    CONF_BONUS_FROM: 8,
    CONF_BONUS_TO: 17,
    CONF_FEED_IN_FIXED: 0.077,  # EUR/kWh, only used for Germany
    CONF_PRICES: PRICES_RAW,
    CONF_CONTRACT_START: "",
    CONF_SENSOR_NET: "",
    CONF_SENSOR_SOLAR: "",
    CONF_SENSOR_BATTERY: "",
    CONF_BATTERY_INVERT: False,
    CONF_SENSOR_EV: "",
    CONF_SOLAR_TODAY: "",
    CONF_SOLAR_TOMORROW: "",
    CONF_CONTRACT_TYPE: CONTRACT_DYNAMIC,  # = how v1 behaved: HBC Dynamic + plan
    CONF_TARIFF: TARIFF_SINGLE,
    CONF_FEED_IN_PRICE: 0.0,  # EUR/kWh, Fixed contract
    CONF_PRICE_FIXED: 0.30,  # EUR/kWh, Fixed contract (filled in by the user)
    CONF_PRICE_DAY: 0.35,  # EUR/kWh, Day/night contract
    CONF_PRICE_NIGHT: 0.25,  # EUR/kWh, Day/night contract
    CONF_CAP_TARIFF: 55,  # EUR/kW/year, Flanders
    CONF_OWN_LIMIT: 0,  # W, optional own limit (0 = none), Flanders
    CONF_NIGHT_FROM: None,  # h, start of the night (Day/night contract); None = country default (NL 23, BE 22), see daluren.py
    CONF_NIGHT_TO: None,  # h, end of the night (default 7)
    CONF_WEEKEND: None,  # None = country default (NL and BE on, others off)
    CONF_HOLIDAYS: None,  # None = country default (NL on, others off)
    CONF_FLANDERS: False,
    CONF_PRICE_COUNTRY: COUNTRY_AUTO, CONF_SUPPLIER: "", CONF_PROFILE_DAY: "", CONF_FIXED_KIND: "vast", CONF_ENERGY_TAX: 0.0,
    CONF_PRICE_FACTOR: 1.0, CONF_PRICE_FACTOR_FEED: 1.0, CONF_FEED_IN_MARKUP: 0.0, CONF_BONUS_AUTO: False,
    CONF_FEED_FOLLOWS: False, CONF_FEED_FACTOR: 1.0, CONF_FEED_ADD_CT: 0.0, CONF_FEED_BASIS: "automatisch", CONF_FEED_MONTHLY: 0.0,
    CONF_FEE_TIER_KWH: 0, CONF_FEE_ABOVE: 0.0, CONF_BONUS_ON: True, CONF_BONUS_POSITIVE: True, CONF_BONUS_CAP_KWH: 0,
    CONF_BONUS_YEAR: "kalender", CONF_BONUS_CAP_PRICE: 0.0, CONF_BONUS_BATTERY: True, CONF_FLOOR_ON: False, CONF_FLOOR: 0.0,
    CONF_EEG_NO_NEGATIVE: True,  # an entry from before the contract part keeps False (pin_contract)
    CONF_FEED_START_KWH: 0, CONF_NET_ON: False, CONF_NET_HIGH: 0.0, CONF_NET_LOW: 0.0, CONF_NET_FROM: 7, CONF_NET_TO: 23,
    CONF_FIXED_FEE: 0.0, CONF_OWN_SELL: "", CONF_SHOW_ALL: False,
}

# what "back to standard" can put back per country (service batterijplan.automatisch)
LAND_KEYS = (CONF_PRICE_COUNTRY, CONF_VAT, CONF_ENERGY_TAX, CONF_STORAGE_FEE, CONF_FEED_IN_FEE, CONF_FEED_IN_BONUS, CONF_BONUS_ON)

# Home Battery Control (HBC) entities
HBC_PRICES = "sensor.hbc_energy_prices_data"
HBC_STRATEGY = "input_select.house_battery_strategy"
HBC_DELTA = "input_number.house_battery_strategy_dynamic_threshold_delta"
HBC_COUNT = "input_number.house_battery_count"
HBC_FORECAST_POINTER = "input_text.house_battery_strategy_solar_forecast_entity_id"
HBC_RESERVED = "input_number.house_battery_solar_reserved_for_house"
HBC_MAX_ENERGY = "input_number.house_battery_total_max_available_energy"
HBC_CHEAPEST_HRS = "input_number.house_battery_strategy_dynamic_cheapest_hrs"
HBC_EXPENSIVE_HRS = "input_number.house_battery_strategy_dynamic_expensive_hrs"
# HBC peak shaving (import limit), used for Belgium
HBC_LIMIT_IMPORT_ON = "input_boolean.house_battery_control_has_power_limit_import"
HBC_LIMIT_IMPORT_W = "input_number.house_battery_control_power_limit_import"
HBC_STRATEGY_SELF = "Self-consumption"
HBC_STRATEGY_CHARGE = "Charge"  # used for charging at night under a Day/night contract
# the three HBC settings Batterijplan may advise on / adjust: key -> (helper, difference that counts, unit)
HBC_SETTINGS = {
    "cheapest": (HBC_CHEAPEST_HRS, 1.0, "h"),
    "expensive": (HBC_EXPENSIVE_HRS, 1.0, "h"),
    "solar": (HBC_RESERVED, 1.0, "kWh"),
}

# keys of the switches (restored on start)
SWITCH_LIVE = "batterijplan_live"
SWITCH_HBC_AUTO = "batterijplan_hbc_auto"
SWITCH_FLANDERS = "batterijplan_vlaanderen"
SWITCH_COLORS = "batterijplan_volg_ha_kleuren"
OBSOLETE_ENTITIES = (("select", "batterijplan_land"), ("switch", "batterijplan_proefmodus"),  # of the first dev builds
                     ("switch", "batterijplan_experiment_capaciteit"))  # capacity is always on; all of these are removed from the registry at setup
SWITCH_RULES = {
    "laden": "batterijplan_regel_laden",
    "ontladen": "batterijplan_regel_ontladen",
    "vasthouden": "batterijplan_regel_vasthouden",
    "terugleveren": "batterijplan_regel_terugleveren",
    "elk_kwartier": "batterijplan_regel_elk_kwartier",  # 2.0.0: charge from the grid in any cheap quarter, not only HBC's cheap hours
    "verkoopreserve": "batterijplan_regel_verkoopreserve",  # 2.0.0 (issue #9): fill HBC's 'Keep energy in reserve' (verkoopreserve.py)
}
RULES_DEFAULT_OFF = ("elk_kwartier", "verkoopreserve")  # they write HBC settings, so you turn them on yourself
# HBC Sell strategy (2.0.0, rule 'verkoopreserve'): Batterijplan only writes the reserve, it only reads 'Sell until' and 'Then use'
HBC_SELL_RESERVE = "input_number.house_battery_strategy_sell_target_energy"
HBC_SELL_GOAL = "input_select.house_battery_strategy_sell_goal"
HBC_SELL_THEN = "input_select.house_battery_strategy_sell_goal_reached"

OWN_SOLAR_SENSOR = "sensor.batterijplan_zon_voor_hbc"
STORAGE_VERSION = 1
FRONTEND_URL = "/batterijplan_frontend"


def internal_contract(raw: object, tariff: object) -> str:
    """Contract as the logic uses it. The user chooses Fixed or Dynamic (step 1) and, with Fixed, a single or dual rate (step 2):
    Fixed + single = internal 'vast', Fixed + dual = internal 'dag_nacht'. A stored 'dag_nacht' (first dev build) counts as Fixed + dual."""
    v = str(raw or "").lower()
    if v == CONTRACT_DAYNIGHT:
        return CONTRACT_DAYNIGHT
    if v == CONTRACT_FIXED:
        return CONTRACT_DAYNIGHT if str(tariff or "").lower() == TARIFF_DUAL else CONTRACT_FIXED
    return CONTRACT_DYNAMIC


def migrate_contract(raw: object) -> dict[str, str] | None:
    """Options to store once for a contract value of the first dev build ('dag_nacht' -> Fixed + dual rate); None = nothing to do."""
    if str(raw or "").lower() == CONTRACT_DAYNIGHT:
        return {CONF_CONTRACT_TYPE: CONTRACT_FIXED, CONF_TARIFF: TARIFF_DUAL}
    return None


def ha_country(country: object) -> str:
    """Country for night hours, public holidays and wording: from Home Assistant (nl / be / de), anything else counts as nl."""
    c = str(country or "").lower()
    return c if c in COUNTRIES else COUNTRY_NL


def pin_off_peak(data: dict, options: dict, country: str | None) -> dict:
    """Entries made before the separate public-holiday switch (klus 2): write down what applies to them now, so nothing changes
    by itself. Before, one setting ruled weekend and holidays, and unset meant: on in the Netherlands, off elsewhere."""
    merged = {**data, **options}
    weekend = merged.get(CONF_WEEKEND)
    weekend = ha_country(country) == "nl" if weekend is None else bool(weekend)
    holidays = merged.get(CONF_HOLIDAYS)
    return {**options, CONF_WEEKEND: weekend, CONF_HOLIDAYS: weekend if holidays is None else bool(holidays)}


def migrate_options(data: dict, options: dict) -> dict | None:
    """New options for an entry of v1 / the first dev builds, or None when nothing changes. Nothing is lost:
    - contract 'dag_nacht' -> Fixed + dual rate;
    - a stored country 'be' -> the Flanders switch on (the country itself now comes from Home Assistant);
    - the stored country and the trial mode are dropped from the options."""
    merged = {**data, **options}
    new = dict(options)
    mc = migrate_contract(merged.get(CONF_CONTRACT_TYPE))
    if mc:
        new.update(mc)
    if CONF_FLANDERS not in new and str(merged.get(CONF_COUNTRY) or "").lower() == COUNTRY_BE:
        new[CONF_FLANDERS] = True
    new.pop(CONF_COUNTRY, None)
    new.pop(CONF_TRIAL, None)
    return new if new != options else None


def pin_contract(options: dict) -> dict:
    """Entries made before the contract part (klus 5b): a German fixed compensation was also counted at a negative market price; that stays so
    until the user switches it. Everything else is neutral at its default."""
    return {**options, CONF_EEG_NO_NEGATIVE: bool(options.get(CONF_EEG_NO_NEGATIVE, False))}


def effective_country(settings: dict, country: object) -> str:
    """The country the prices and the off-peak hours follow: the one chosen in the settings, else the country of Home Assistant (default nl)."""
    c = str(settings.get(CONF_PRICE_COUNTRY) or COUNTRY_AUTO).lower()
    return c if c in PRICE_COUNTRIES else str(country or "nl").lower()


def energy_tax_table(country: object) -> dict[int, float]:
    """year -> energy tax (EUR/kWh excl. VAT) that is known for this country."""
    return dict(_ENERGY_TAX.get(str(country or "").lower(), {}))


def energy_tax_follows(value: object, country: object) -> bool:
    """Does the stored setting follow the table: empty, or the amount of a known year. Without a table for the country: no."""
    tab = energy_tax_table(country)
    if not tab:
        return False
    if value in (None, ""):
        return True
    try:
        v = float(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return False
    return any(abs(v - x) <= 1e-9 for x in tab.values())


def country_standard(country: object) -> dict:
    """The standard of LAND_KEYS in this country (None = empty: the energy tax follows the table). The add-on and the bonus of the defaults
    are those of a Dutch supplier; another country starts neutral."""
    c = str(country or "").lower()
    nl = c == COUNTRY_NL or c not in VAT_BY_COUNTRY
    return {CONF_PRICE_COUNTRY: COUNTRY_AUTO, CONF_VAT: VAT_BY_COUNTRY.get(c, DEFAULTS[CONF_VAT]), CONF_ENERGY_TAX: None,
            CONF_STORAGE_FEE: DEFAULTS[CONF_STORAGE_FEE], CONF_FEED_IN_FEE: DEFAULTS[CONF_FEED_IN_FEE] if nl else 0.0,
            CONF_FEED_IN_BONUS: DEFAULTS[CONF_FEED_IN_BONUS] if nl else 0.0, CONF_BONUS_ON: nl}


def back_to_standard(settings: dict, keys: object, country: object) -> dict:
    """What "back to standard" writes for these settings. When the country goes back too, the standard of the country of Home Assistant counts.
    The purchase fee and the energy tax go back together: they were one amount in earlier versions, so one alone would count double or not at all."""
    keys = [str(k) for k in (keys or ())]  # type: ignore[union-attr]
    if not keys or any(k not in LAND_KEYS for k in keys):
        raise ValueError(f"not a setting that has a standard per country: {keys}")
    if CONF_ENERGY_TAX in keys or CONF_STORAGE_FEE in keys:
        keys = [*dict.fromkeys([*keys, CONF_STORAGE_FEE, CONF_ENERGY_TAX])]
    std = country_standard(effective_country({} if CONF_PRICE_COUNTRY in keys else settings, country))
    return {k: std[k] for k in keys}
