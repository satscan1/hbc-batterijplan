"""Supplier profiles of the contract model: start values of the blocks per supplier. Data only, no Home Assistant imports.

A profile sets every block of the contract model in one go: what a profile does not name goes back to neutral (``NEUTRAL``). The values are start values of ``STAND``
(a supplier changes them often): the screen calls them "automatisch" as long as the user does not change them, and "eigen waarde" after that. Amounts per kWh (EUR),
percentages in %, limits in kWh per year. Prices of suppliers are as they publish them; Batterijplan adds or removes no VAT on the feed-in side (docs 11).

(22-12-2026, v1.2.0) ``PROFIELEN`` holds the values up to and including 31-12-2026, ``VANAF_2027`` only what changes on 1-1-2027 (``INGANG``). Nothing changes silently: only who chose the profile, or
applied it again, since 1.2.0 (the hidden mark ``CONF_PROFILE_DAY``) gets the new values on that day, per quarter in local time, and only for a value that still is the one of the profile. Everybody else keeps
exactly what is stored and gets the proposal once (migrate.profile_proposal).
"""
from __future__ import annotations

from typing import Any

try:  # package import (Home Assistant) or flat import (offline tests)
    from .const import CONF_PROFILE_DAY, CONF_SUPPLIER, DEFAULTS
except ImportError:  # pragma: no cover
    from const import CONF_PROFILE_DAY, CONF_SUPPLIER, DEFAULTS  # type: ignore[no-redef]

STAND = "22-12-2026"
INGANG = "2027-01-01"  # the first day (local) of the values in VANAF_2027

# the blocks of the contract model at neutral: no bonus, one add-on, the basis market price plus add-on (what Batterijplan did before the contract model)
NEUTRAL: dict[str, Any] = {
    "teruglever_basis": "markt_opslag", "teruglever_toeslag": 0.0, "toeslag_trap_kwh": 0, "toeslag_boven": 0.0, "teruglever_opslag_pct": 0.0,
    "bonus_aan": False, "teruglever_bonus": 0.0, "bonus_auto": False, "bonus_van": 8, "bonus_tot": 17, "bonus_alleen_positief": True, "bonus_max_kwh": 0, "bonus_jaar": "kalender", "bonus_max_basis": 0.0,
    "bonus_ook_batterij": True, "teruglever_bodem_aan": False, "teruglever_bodem": 0.0, "teruglever_maandindex": 0.0,
}


def _p(land: str, **kv: Any) -> dict[str, Any]:
    return {"land": land, **kv}


PROFIELEN: dict[str, dict[str, Any]] = {
    # ---- Nederland
    # Zonneplan Dynamisch (24-11-2026): afname = EPEX x 1,21 + inkoopvergoeding 0,02 incl. btw + energiebelasting; Batterijplan telt btw op opslag en
    # energiebelasting, dus hier zonder btw (0,02 / 1,21, op 5 decimalen). De energiebelasting staat niet in het profiel: die komt per jaar uit const.TAXES. Teruglevering = afnameprijs zonder energiebelasting (EPEX x 1,21 + 0,02), t/m 31-12-2026 plus de
    # energiebelasting tot het eigen verbruik (saldering). Zonnebonus 10 % van (EPEX + 0,02), zonsopkomst tot zonsondergang, alleen bij een positieve basis, tot 7500 kWh per kalenderjaar.
    # Vanaf 1-1-2027 (22-12-2026) is de teruglevering EPEX zonder btw; binnen de Zonnebonus (EPEX + 0,0165) x 1,10. Dat rekent prices.py uit de 0,02 incl. btw hieronder, voor iedereen met dit profiel.
    "Zonneplan": _p("nl", opslag=0.01653, teruglever_basis="afname_zonder_eb", teruglever_toeslag=0.02, bonus_aan=True, teruglever_bonus=10.0, bonus_auto=True,
                    bonus_alleen_positief=True, bonus_max_kwh=7500, bonus_jaar="kalender"),
    "Frank Energie (met Slim Terugleveren)": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=0.0182, bonus_aan=True, teruglever_bonus=15.0, bonus_auto=True),
    "Frank Energie (zonder Slim Terugleveren)": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0127),
    "NextEnergy": _p("nl", teruglever_basis="markt", bonus_aan=True, teruglever_bonus=50.0, bonus_auto=False, bonus_van=6, bonus_tot=22, bonus_alleen_positief=True, bonus_max_kwh=6000, bonus_jaar="contract"),
    "Budget Thuis (vanaf 2027)": _p("nl", teruglever_basis="markt", bonus_aan=True, teruglever_bonus=30.0, bonus_auto=True, bonus_max_kwh=5000, bonus_jaar="kalender", bonus_max_basis=0.20),
    "Innova": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=0.00605, toeslag_trap_kwh=5000, toeslag_boven=-0.02178),
    "ANWB": _p("nl", teruglever_basis="markt"),
    "Coolblue": _p("nl", teruglever_basis="markt"),
    "Budget Energie": _p("nl", teruglever_basis="markt"),
    "Vattenfall": _p("nl", teruglever_basis="markt"),  # (22-12-2026) new
    "Tibber": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0248),
    "Vandebron": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0136),
    "Eneco": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0292),
    "Essent": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0253),
    "Pure Energie": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0307),
    "Greenchoice": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0224),
    "Energiek": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0180),
    "Mega": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0250),
    "Powerpeers": _p("nl", teruglever_basis="markt_opslag", teruglever_toeslag=-0.0248),
    # ---- België: injectie op de maandindex van de beurs; Batterijplan heeft geen bron voor die index, je vult hem zelf in (docs 11)
    "België: maandindex": _p("be", teruglever_basis="maandindex"),
    "Engie (België)": _p("be", teruglever_basis="maandindex", teruglever_bodem_aan=True, teruglever_bodem=0.0),
    "Luminus (België)": _p("be", teruglever_basis="maandindex", teruglever_bodem_aan=True, teruglever_bodem=0.0),
    "EnergyVision (België)": _p("be", teruglever_basis="maandindex", teruglever_bodem_aan=True, teruglever_bodem=0.01),
    # ---- Duitsland: dynamisch met opslag; teruglevering tegen de vaste EEG-vergoeding (het bedrag staat in de instelling Vast terugleveringstarief)
    "Duitsland: dynamisch met EEG-vergoeding": _p("de", teruglever_basis="vast"),
}
# What changes in a profile on 1-1-2027 (22-12-2026, F and I); a profile that is not here stays the same: Frank Energie without Slim Terugleveren, Greenchoice, Essent, ANWB, Coolblue, Vattenfall, ...
# Zonneplan is not here: its new rule goes in by itself on that day (prices.zonder_btw). Only settings that a price model reads per quarter (engine.price_model).
VANAF_2027: dict[str, dict[str, Any]] = {
    "Frank Energie (met Slim Terugleveren)": {"teruglever_toeslag": 0.0150},
    "NextEnergy": {"bonus_aan": False},  # no Zonnebonus for a home with a battery
    "Budget Thuis (vanaf 2027)": {"bonus_ook_batterij": False},  # the bonus does not count for power from the battery
    "Innova": {"teruglever_toeslag": 0.0050},  # up to 5,000 kWh; above it -0.02178 as it was
    "Tibber": {"teruglever_toeslag": 0.0},
    "Vandebron": {"teruglever_toeslag": -0.0213},
    "Eneco": {"teruglever_toeslag": -0.0224},
    "Pure Energie": {"teruglever_toeslag": -0.0199},
    "Energiek": {"teruglever_toeslag": -0.0149},
    "Mega": {"teruglever_toeslag": -0.0303},
    "Powerpeers": {"teruglever_toeslag": -0.0121},
}
# (22-12-2026, E1) The legal minimum of the feed-in price as the supplier applies it: (first day, last day, part of the bare supply tariff = market price + purchase fee, without VAT and energy tax). Zonneplan
# applies it per quarter and not in a quarter with a negative market price. The law (Energiewet art. 2.34 lid 9, until 1-1-2030) holds for every supplier but names no period, and how the others apply it is not known:
# a supplier that is not here has no such rule in Batterijplan. This is no setting: it only counts together with the rule of the supplier itself (prices.zonder_btw).
WETTELIJK_MIN: dict[str, tuple[str, str, float]] = {"Zonneplan": ("2027-01-01", "2029-12-31", 0.5)}


# (23-12-2026) The kind of contract, only where the profile says so itself: Zonneplan Dynamisch (docs 11) and the German profile with "dynamisch" in its name. Every other profile only holds what is paid
# for feed-in; the project does not say which kinds of contract such a supplier sells, so the screen asks and fills in nothing.
SOORT: dict[str, str] = {"Zonneplan": "dynamisch", "Duitsland: dynamisch met EEG-vergoeding": "dynamisch"}


def wettelijk_min(naam: Any) -> tuple[str, str, float] | None:
    n = str(naam or "").strip().casefold()
    return next((v for k, v in WETTELIJK_MIN.items() if k.casefold() == n), None)


# (22-12-2026) said with every amount that is not certain
ONZEKER = "De leverancier noemt dit bedrag niet openbaar of bronnen verschillen erover: vergelijk het met je eigen contract."
NOTES: dict[str, str] = {
    "Frank Energie (met Slim Terugleveren)": "Het percentage is ongeveer 15 procent en geldt alleen als Slim Terugleveren aanstaat. " + ONZEKER,
    **{n: ONZEKER for n in ("Frank Energie (zonder Slim Terugleveren)", "Vandebron", "Eneco", "Essent", "Pure Energie", "Energiek", "Mega", "Powerpeers")},
    "Budget Thuis (vanaf 2027)": "Het contract begint in 2027; de bonus is over de basis tot hoogstens 0,20 per kWh.",
    "Zonneplan": "Tot en met 31-12-2026 is de teruglevering de afnameprijs zonder energiebelasting, met de energiebelasting erbij tot je eigen verbruik (salderen). Vanaf 1-1-2027 krijg je de kale marktprijs zonder btw. Tussen zonsopkomst en zonsondergang, tot 7500 kWh per jaar, komt daar de inkoopvergoeding zonder btw (1,65 cent) bij, en 10 procent over het totaal als dat positief is. Van 2027 tot en met 2029 krijg je minstens de helft van marktprijs plus inkoopvergoeding, behalve als de marktprijs negatief is.",
    "Innova": "De toeslag geldt tot 5000 kWh teruglevering per jaar, daarboven de lagere waarde. " + ONZEKER,
    "Duitsland: dynamisch met EEG-vergoeding": "Geen vergoeding bij een negatieve marktprijs (nieuwe installaties).",
}


# (23-12-2026) one short line for the overview of Contract and prices: only what the values themselves do not say. The long NOTES are not on that screen any more.
KORT: dict[str, str] = {"Frank Energie (met Slim Terugleveren)": "De bonus geldt alleen als Slim Terugleveren aanstaat.",
                        "Budget Thuis (vanaf 2027)": "Dit contract begint in 2027.",
                        "Duitsland: dynamisch met EEG-vergoeding": "Niets krijgen bij een negatieve beursprijs geldt voor nieuwe installaties."}


def onzeker(naam: str) -> bool:
    """The supplier does not publish an amount of this profile, or sources differ about it."""
    return ONZEKER in NOTES.get(naam, "")


def eigen_regel(naam: str) -> dict[str, Any]:
    """The rule of the supplier itself from 1-1-2027, for the screen (``prices.zonder_btw``: feed-in is the bare market price without VAT, the purchase fee only counts within the bonus); {} for who has none."""
    m = wettelijk_min(naam)
    return {"dag": INGANG, "minst_tot": m[1], "minst_deel": m[2]} if m else {}


def apply(name: str) -> dict[str, Any]:
    """Every setting of the contract model for the supplier ``name`` (neutral where the profile says nothing). Unknown name: empty."""
    p = PROFIELEN.get(name)
    if p is None:
        return {}
    return {**NEUTRAL, **{k: v for k, v in p.items() if k != "land"}}


def _gelijk(a: Any, b: Any) -> bool:
    if isinstance(a, bool) or isinstance(b, bool):
        return a is b
    try:
        return abs(float(a) - float(b)) <= 1e-9
    except (TypeError, ValueError):
        return a == b


def nieuw(opts: dict[str, Any]) -> dict[str, Any]:
    """The values of ``VANAF_2027`` for the supplier in these settings, only for a setting that still is the one of the profile: an own value always wins."""
    naam = str(opts.get(CONF_SUPPLIER) or "").strip()
    oud = apply(naam)
    return {k: v for k, v in VANAF_2027.get(naam, {}).items() if _gelijk(opts.get(k, DEFAULTS.get(k)), oud[k])}


def nog(opts: dict[str, Any], dag: str) -> dict[str, Any]:
    """What has to lie over the stored settings on day ``dag`` (ISO, local): the values from 1-1-2027, for who chose the profile since 1.2.0 and before that day. {} for everybody else."""
    gekozen = str(opts.get(CONF_PROFILE_DAY) or "")
    return nieuw(opts) if gekozen and gekozen < INGANG <= dag else {}


def vouw(opts: dict[str, Any], dag: str) -> dict[str, Any]:
    """From 1-1-2027 on, at the start and before the first write: the values of ``nog`` really go into the settings, once (the mark gets today's date). After that a value the user chooses is the user's, also
    when it is the old value of the profile."""
    gekozen = str(opts.get(CONF_PROFILE_DAY) or "")
    return {**nog(opts, dag), CONF_PROFILE_DAY: dag} if gekozen and gekozen < INGANG <= dag else {}


WIJZIG_TXT: dict[str, dict[str, str]] = {
    "nl": {"vanaf": "Vanaf 1-1-2027: {wat}.", "teruglever_toeslag": "een teruglevertoeslag van {nieuw} in plaats van {oud} euro per kWh", "bonus_aan": "geen terugleverbonus meer als je een thuisbatterij hebt",
           "bonus_ook_batterij": "de terugleverbonus telt niet voor stroom uit de batterij"},
    "en": {"vanaf": "From 1-1-2027: {wat}.", "teruglever_toeslag": "a feed-in add-on of {nieuw} instead of {oud} euro per kWh", "bonus_aan": "no feed-in bonus any more if you have a home battery",
           "bonus_ook_batterij": "the feed-in bonus does not count for power from the battery"},
    "de": {"vanaf": "Ab dem 1.1.2027: {wat}.", "teruglever_toeslag": "ein Einspeisezuschlag von {nieuw} statt {oud} Euro pro kWh", "bonus_aan": "kein Einspeisebonus mehr, wenn du eine Heimbatterie hast",
           "bonus_ook_batterij": "der Einspeisebonus zählt nicht für Strom aus der Batterie"},
}


def bedrag(v: float, lang: str) -> str:
    """An amount in EUR per kWh as the settings show it, with the decimal sign of the language and at least two decimals: 0.00, 0.05, -0.0213."""
    s = f"{v:.5f}".rstrip("0")
    s = s + "0" * max(0, 2 - len(s.split(".")[1]))
    return s if lang == "en" else s.replace(".", ",")


def wijziging(naam: str, lang: str, velden: Any = None) -> str:
    """One sentence with what changes in the profile ``naam`` on 1-1-2027 (only ``velden`` when given); empty when nothing changes."""
    tx, oud = WIJZIG_TXT.get(lang, WIJZIG_TXT["en"]), apply(naam)
    wat = [tx[k].format(nieuw=bedrag(v, lang), oud=bedrag(oud[k], lang)) if k == "teruglever_toeslag" else tx[k] for k, v in VANAF_2027.get(naam, {}).items() if velden is None or k in velden]
    return tx["vanaf"].format(wat=", ".join(wat)) if wat else ""


def names(country: str | None = None) -> list[str]:
    """The supplier names for a country (all when None)."""
    c = (country or "").lower()
    return [n for n, p in PROFIELEN.items() if not c or p["land"] == c]
