"""The contract part of the coordinator, taken over from Batterijplan Pro: builds the price model (prices.py) from the settings.

No Home Assistant imports, so it can be tested on its own. The coordinator brings ``settings``, ``hass`` (country, time zone, location), ``contract``, ``_is_dal`` and the counter
``export`` (feedin.py)."""
from __future__ import annotations

import time
from datetime import date, datetime, timedelta
from typing import Any

try:  # package import (Home Assistant) or flat import (offline tests)
    from . import const as C, leveranciers, prices, sunlight, tijd
except ImportError:  # pragma: no cover
    import const as C  # type: ignore[no-redef]
    import leveranciers  # type: ignore[no-redef]
    import prices  # type: ignore[no-redef]
    import sunlight  # type: ignore[no-redef]
    import tijd  # type: ignore[no-redef]

# The settings of which the window asks once whether they are right, as long as nobody filled them in
INGEVULD = (C.CONF_CONTRACT_TYPE, C.CONF_STORAGE_FEE, C.CONF_PRICE_FIXED, C.CONF_PRICE_DAY, C.CONF_PRICE_NIGHT, C.CONF_FEED_IN_PRICE, C.CONF_FEED_BASIS, C.CONF_FEED_IN_FEE,
            C.CONF_FEED_MONTHLY, C.CONF_FEED_IN_FIXED, C.CONF_BONUS_ON)
VELDNAAM = {C.CONF_FEED_IN_PRICE: "terugleverprijs"}  # stored name -> the name of the setting on the screen, where the two differ


def to_store(settings: dict[str, Any], known: Any, written: Any) -> dict[str, Any]:
    """What goes into the options: every setting, except a default nobody filled in yet (INGEVULD). ``known``: already in the entry; ``written``: changed now."""
    return {k: v for k, v in settings.items() if k not in INGEVULD or k in known or k in written}


def _f(v: Any, default: float) -> float:
    try:
        return default if v in (None, "") else float(v)
    except (TypeError, ValueError):
        return default


def _tax(tab: dict[int, float], year: int) -> float:
    return float(tab[max((y for y in tab if y <= year), default=min(tab))]) if tab else 0.0


def for_new_install(form: dict[str, Any], country: str | None, year: int) -> dict[str, Any]:
    """The settings of a NEW installation: the start values of the country (VAT, feed-in blocks) and the energy tax from the table. Only what somebody filled in counts as filled in.
    A purchase fee that is as high as the energy tax itself has that tax in it already: then the tax stays 0, so nothing counts twice."""
    start = {**C.DEFAULTS, **C.country_standard(country), **form}
    tax = _tax(C.energy_tax_table(C.effective_country(start, country)), year)
    if tax > 0 and _f(form.get(C.CONF_STORAGE_FEE), 0.0) >= tax:
        start[C.CONF_ENERGY_TAX] = 0.0
    return to_store(start, form, {k for k, v in start.items() if v != C.DEFAULTS.get(k)})


def with_supplier(old: dict[str, Any], values: dict[str, Any], today: str, ha_country: str | None) -> dict[str, Any]:
    """``values`` plus what a write has to bring along: the new values of the supplier from 1-1-2027 (once), and, when a supplier is chosen, the day of that choice and the energy tax.

    Earlier versions had one amount for energy tax and purchase fee together (the energy tax is then 0). When a supplier is chosen the tax follows the table of the country, and the
    amount that was there is split: what is left after the tax is the purchase fee. So the purchase price stays the same and nothing counts twice."""
    out = {**{k: v for k, v in leveranciers.vouw(old, today).items() if k not in values}, **values}
    if C.CONF_SUPPLIER not in values:
        return out
    out[C.CONF_PROFILE_DAY] = today if str(values[C.CONF_SUPPLIER] or "").strip() in leveranciers.PROFIELEN else ""
    tab = C.energy_tax_table(C.effective_country({**old, **values}, ha_country))
    if tab and str(values[C.CONF_SUPPLIER] or "").strip() and C.CONF_ENERGY_TAX not in values and old.get(C.CONF_ENERGY_TAX) not in (None, "") and abs(_f(old.get(C.CONF_ENERGY_TAX), 0.0)) <= 1e-9:
        amount, tax = _f(old.get(C.CONF_STORAGE_FEE), 0.0), _tax(tab, int(today[:4]))
        out[C.CONF_ENERGY_TAX] = None
        if C.CONF_STORAGE_FEE not in values and amount >= tax > 0:  # smaller than the tax: the tax was never in it, it is the purchase fee already
            out[C.CONF_STORAGE_FEE] = round(amount - tax, 5)
    return out


class ContractPrices:
    """Mixin for the coordinator."""

    settings: dict[str, Any]

    # ---- what counts today
    def _today(self) -> date:
        return datetime.fromtimestamp(time.time(), tijd.zone(self.hass.config.time_zone)).date()

    @property
    def price_country(self) -> str:
        """The country of the contract: chosen in the settings, else that of Home Assistant."""
        return C.effective_country(self.settings, self.hass.config.country)

    def settings_now(self) -> dict[str, Any]:
        """The settings that count today: what is stored, and from 1-1-2027 the new values of the chosen supplier over it."""
        nog = leveranciers.nog(self.settings, self._today().isoformat())
        return {**self.settings, **nog} if nog else self.settings

    def feed_basis(self) -> str:
        """The basis of the feed-in price; "automatisch" = the fixed compensation in Germany, else market price plus add-on."""
        b = str(self.settings.get(C.CONF_FEED_BASIS) or "automatisch")
        return ("vast" if self.price_country == "de" and not self.settings.get(C.CONF_FLANDERS) else "markt_opslag") if b == "automatisch" else b

    def eeg_fixed(self) -> bool:
        """Feed-in under a fixed compensation (Germany, EEG): the battery then may not feed in grid power at that compensation."""
        return self.contract == C.CONTRACT_DYNAMIC and self.feed_basis() == "vast"

    def energy_tax_years(self) -> dict[int, float] | None:
        """The energy tax per year from the table, only when the setting follows it; an own value stays the setting in every year."""
        return C.energy_tax_table(self.price_country) if C.energy_tax_follows(self.settings.get(C.CONF_ENERGY_TAX), self.price_country) else None

    def energy_tax_now(self) -> float:
        """The energy tax (EUR/kWh excl. VAT) in use now: the setting, or the amount of this year from the table."""
        tab = self.energy_tax_years()
        if not tab:
            return _f(self.settings.get(C.CONF_ENERGY_TAX), 0.0)
        year = self._today().year
        return tab[max((y for y in tab if y <= year), default=min(tab))]

    # ---- the limits in kWh per year
    def _contract_year(self, today: date) -> str | None:
        """First day (ISO) of the contract year that holds today (without a start date the calendar year), or None when the contract has not started yet."""
        try:
            cs = date.fromisoformat(str(self.settings.get(C.CONF_CONTRACT_START) or ""))
        except ValueError:
            cs = None
        if cs is not None and cs > today:
            return None
        m, d = (cs.month, cs.day) if cs else (1, 1)
        y = today.year if (today.month, today.day) >= (m, d) else today.year - 1
        try:
            return date(y, m, d).isoformat()
        except ValueError:  # 29 February
            return date(y, m, 28).isoformat()

    def bonus_year_start(self, today: date) -> str:
        jan1 = date(today.year, 1, 1).isoformat()
        return (self._contract_year(today) or jan1) if str(self.settings.get(C.CONF_BONUS_YEAR) or "kalender") == "contract" else jan1

    def feed_in_kwh_year(self, today: date) -> float:
        """kWh fed in so far in the year of the limits: what was counted plus the start value."""
        return self.export.since(self.bonus_year_start(today), _f(self.settings.get(C.CONF_FEED_START_KWH), 0.0))

    def feed_in_kwh_years(self, today: date) -> dict[str, float] | None:
        """Around the start of a year of the limits: the kWh per year, {first day: kWh}; a year that still has to begin is 0. None = one year, ``feed_in_kwh_year`` counts for all."""
        starts = sorted({self.bonus_year_start(today + timedelta(days=d)) for d in (-1, 0, 1, 2)})
        if len(starts) < 2:
            return None
        begin = _f(self.settings.get(C.CONF_FEED_START_KWH), 0.0)
        tot = [0.0 if s > today.isoformat() else self.export.since(s, begin) for s in starts]
        return {s: round(max(tot[i] - (tot[i + 1] if i + 1 < len(tot) else 0.0), 0.0), 4) for i, s in enumerate(starts)}

    def salder_room_kwh(self, today: date) -> float:
        """Saldering: kWh taken from the grid minus kWh fed in since the start of the contract in this calendar year, else since 1 January."""
        jan1 = date(today.year, 1, 1).isoformat()
        start = str(self.settings.get(C.CONF_CONTRACT_START) or "").strip()
        return self.export.salder_ruimte(start if len(start) == 10 and jan1 <= start <= today.isoformat() else jan1)

    # ---- the price model
    def price_model(self) -> prices.PriceModel:
        """The price model of today; when the values of the supplier change on 1-1-2027, every quarter is priced with the values of its own day (also in a plan over New Year)."""
        straks = leveranciers.nog(self.settings, leveranciers.INGANG)
        if not straks:
            return self._price_model(self.settings)
        m = self._price_model(self.settings_now())
        m.wissel = (leveranciers.INGANG, self._price_model(self.settings), self._price_model({**self.settings, **straks}))
        return m

    def _price_model(self, x: dict[str, Any]) -> prices.PriceModel:
        basis, today, cfg = self.feed_basis(), self._today(), self.hass.config
        counts = _f(x.get(C.CONF_BONUS_CAP_KWH), 0.0) > 0 or _f(x.get(C.CONF_FEE_TIER_KWH), 0.0) > 0  # a limit in kWh per year is in use
        lat, lon = getattr(cfg, "latitude", None), getattr(cfg, "longitude", None)
        return prices.PriceModel(
            contract=self.contract, time_zone=cfg.time_zone, price_fixed=_f(x.get(C.CONF_PRICE_FIXED), 0.30), price_day=_f(x.get(C.CONF_PRICE_DAY), 0.35),
            price_night=_f(x.get(C.CONF_PRICE_NIGHT), 0.25), feed_in_price=_f(x.get(C.CONF_FEED_IN_PRICE), 0.0), is_dal=lambda dt: self._is_dal(dt.timestamp()),
            basis=C.PRICE_BASIS.get(str(x.get(C.CONF_PRICES)), "excl"), vat=_f(x.get(C.CONF_VAT), 21.0) / 100, storage_fee=_f(x.get(C.CONF_STORAGE_FEE), 0.0),
            energy_tax=self.energy_tax_now(), energy_tax_year=self.energy_tax_years(), feed_in_markup=_f(x.get(C.CONF_FEED_IN_MARKUP), 0.0),
            factor_buy=_f(x.get(C.CONF_PRICE_FACTOR), 1.0), factor_sell=_f(x.get(C.CONF_PRICE_FACTOR_FEED), 1.0),
            feed_in_fee=_f(x.get(C.CONF_FEED_IN_FEE), 0.02), feed_in_bonus=_f(x.get(C.CONF_FEED_IN_BONUS), 10.0),
            bonus_from=int(_f(x.get(C.CONF_BONUS_FROM), 8)), bonus_to=int(_f(x.get(C.CONF_BONUS_TO), 17)), bonus_auto=bool(x.get(C.CONF_BONUS_AUTO, False)),
            location=(float(lat), float(lon)) if lat is not None and lon is not None else None,
            fixed_feed_in=_f(x.get(C.CONF_FEED_IN_FIXED), 0.077) if basis == "vast" else None,
            feed_basis=basis, feed_monthly=_f(x.get(C.CONF_FEED_MONTHLY), 0.0), fee_tier_kwh=_f(x.get(C.CONF_FEE_TIER_KWH), 0.0), fee_above=_f(x.get(C.CONF_FEE_ABOVE), 0.0),
            bonus_on=bool(x.get(C.CONF_BONUS_ON, True)), bonus_positive_only=bool(x.get(C.CONF_BONUS_POSITIVE, True)), bonus_cap_kwh=_f(x.get(C.CONF_BONUS_CAP_KWH), 0.0),
            bonus_cap_price=_f(x.get(C.CONF_BONUS_CAP_PRICE), 0.0), bonus_battery=bool(x.get(C.CONF_BONUS_BATTERY, True)),
            fee_in_bonus=str(x.get(C.CONF_SUPPLIER) or "").strip().casefold() == "zonneplan", wettelijk_min=leveranciers.wettelijk_min(x.get(C.CONF_SUPPLIER)),
            floor_on=bool(x.get(C.CONF_FLOOR_ON, False)), floor=_f(x.get(C.CONF_FLOOR), 0.0), eeg_no_negative=bool(x.get(C.CONF_EEG_NO_NEGATIVE, True)),
            ytd_kwh=self.feed_in_kwh_year(today) if counts else 0.0, ytd_year=self.feed_in_kwh_years(today) if counts else None,
            salder_tot=C.SALDEREN_TOT if basis == "afname_zonder_eb" else "",
            salder_ruimte_kwh=self.salder_room_kwh(min(today, date.fromisoformat(C.SALDEREN_TOT))) if basis == "afname_zonder_eb" else 0.0,
            fixed_follows=bool(x.get(C.CONF_FEED_FOLLOWS, False)), fixed_factor=_f(x.get(C.CONF_FEED_FACTOR), 1.0), fixed_add=_f(x.get(C.CONF_FEED_ADD_CT), 0.0) / 100,
            own_sell=self.own_sell if self.own_sell_state == "ok" else None,
            net_on=bool(x.get(C.CONF_NET_ON, False)), net_hi=_f(x.get(C.CONF_NET_HIGH), 0.0), net_lo=_f(x.get(C.CONF_NET_LOW), 0.0),
            net_from=int(_f(x.get(C.CONF_NET_FROM), 7)), net_to=int(_f(x.get(C.CONF_NET_TO), 23)))

    # ---- what the window Contract and prices shows next to the settings
    def contract_now(self, now: float, raw_ct: float | None) -> dict[str, Any]:
        """The settings somebody filled in, the day of the profile, the times of the bonus today and the price of this quarter (EUR/kWh); no price known = None."""
        cfg, today, prijs = self.hass.config, self._today(), None
        if self.contract != prices.CONTRACT_DYNAMIC or raw_ct is not None:
            buy, _sell, sun = prices.prices_split(self.price_model(), prices.quarter_start(now), (raw_ct or 0.0) / 100, True)
            prijs = {"inkoop": round(float(buy), 5), "terug": round(float(sun), 5)}
        times = sunlight.day_times(today, getattr(cfg, "latitude", None), getattr(cfg, "longitude", None), cfg.time_zone)
        hm = [datetime.fromtimestamp(t, tijd.zone(cfg.time_zone)).strftime("%H:%M") for t in times or ()]
        return {"ingevuld": [VELDNAAM.get(k, k) for k in INGEVULD if k in self.config_entry.options or k in self.config_entry.data], "profiel_dag": str(self.settings.get(C.CONF_PROFILE_DAY) or ""),
                "bonus": {"zonop": hm[0], "zononder": hm[1]} if hm else {}, "prijs": prijs}

    # ---- the own feed-in price sensor (only for feed-in)
    def update_own_sell(self, entity: str, attrs: dict[str, Any] | None, now: float) -> None:
        """Keep the prices of the own sensor. No sensor: nothing is used. A sensor that lists no prices ahead is not used (state "geen_vooruit")."""
        if not entity:
            self.own_sell, self.own_sell_state = {}, ""
            return
        if attrs is None:
            self.own_sell_state = self.own_sell_state if self.own_sell else "wacht"
            return
        got = prices.own_forward(attrs, now)
        if not got:
            self.own_sell, self.own_sell_state = {}, "geen_vooruit"
            return
        self.own_sell = {**{t: v for t, v in self.own_sell.items() if t >= now - 2 * 86400}, **got}
        self.own_sell_state = "ok"

    # ---- the check against the price of the supplier (terugprijs.py)
    def own_feed_price(self, now: float, raw_ct: float | None, bonus: bool) -> float | None:
        """The calculated feed-in price (EUR/kWh) of the quarter now for solar surplus; None = no dynamic price known."""
        m = self.price_model()
        if m.contract != prices.CONTRACT_DYNAMIC or raw_ct is None:
            return None
        return float(prices.prices_split(m, prices.quarter_start(now), raw_ct / 100, bonus)[2])

    def saldering_now(self, now: float, raw_ct: float | None) -> float:
        """What saldering adds to that price (EUR/kWh); the supplier shows its price without it."""
        m, qs = self.price_model(), prices.quarter_start(now)
        if raw_ct is None or (m.own_sell is not None and qs in m.own_sell):
            return float(prices.eb_terug(m, datetime.fromtimestamp(qs, tijd.zone(m.time_zone))))
        return float(prices.saldering_deel(m, qs, raw_ct / 100))
