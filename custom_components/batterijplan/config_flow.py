"""Config flow and options flow of Batterijplan, with a takeover step for the old YAML package."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector
from homeassistant.util import dt as dt_util

from . import daluren
from .const import ha_country
from .contractprijs import for_new_install, to_store

from .const import (
    CONF_BONUS_FROM, CONF_BONUS_TO, CONF_CAPACITY, CONF_CONTRACT_START, CONF_FEED_IN_BONUS, CONF_FEED_IN_FEE,
    CONF_FEED_IN_FIXED, CONF_FLANDERS, CONF_CAP_TARIFF, CONF_CONTRACT_TYPE, CONF_OWN_LIMIT, CONF_PRICE_DAY, CONF_PRICE_FIXED, CONF_PRICE_NIGHT, CONTRACTS, CONF_NIGHT_FROM, CONF_NIGHT_TO, CONF_TARIFF, CONF_FEED_IN_PRICE, TARIFFS,
    CONF_MARGIN, CONF_PRICES, CONF_SENSOR_BATTERY, CONF_SENSOR_EV, CONF_SENSOR_NET, CONF_SENSOR_SOLAR,
    CONF_SOLAR_TODAY, CONF_SOLAR_TOMORROW, CONF_STORAGE_FEE, CONF_VAT, DEFAULTS, DOMAIN, PRICES_ALL_IN, PRICES_INCL, PRICES_RAW,
)

SENSOR = selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor"))


def _number(minimum: float, maximum: float, step: float | str, unit: str) -> selector.NumberSelector:
    return selector.NumberSelector(selector.NumberSelectorConfig(
        min=minimum, max=maximum, step=step, unit_of_measurement=unit, mode=selector.NumberSelectorMode.BOX))


def _schema(values: dict[str, Any], expert: bool, country: str | None = None) -> vol.Schema:
    """The form. Optional text fields use ``suggested_value`` so an empty field stays empty."""
    def sug(key: str) -> dict[str, Any]:
        v = values.get(key, DEFAULTS[key])
        if v is None and key in (CONF_NIGHT_FROM, CONF_NIGHT_TO):  # not set yet: show the default of the country
            v = daluren.default_night(ha_country(country))[0 if key == CONF_NIGHT_FROM else 1]
        if key == CONF_OWN_LIMIT and v not in (None, ""):
            v = round(float(v) / 1000, 3)  # stored in W, shown in kW (Flanders thinks in kW)
        if key == CONF_CONTRACT_TYPE and v == "dag_nacht":
            v = "vast"  # first dev build value; shown as Fixed (the rate is set below)
        return {"suggested_value": v} if v not in (None, "") else {}

    fields: dict[Any, Any] = {
        vol.Required(CONF_SENSOR_NET, description=sug(CONF_SENSOR_NET)): SENSOR,
        vol.Required(CONF_SENSOR_BATTERY, description=sug(CONF_SENSOR_BATTERY)): SENSOR,
        vol.Optional(CONF_SENSOR_SOLAR, description=sug(CONF_SENSOR_SOLAR)): SENSOR,
        vol.Optional(CONF_SENSOR_EV, description=sug(CONF_SENSOR_EV)): SENSOR,
        vol.Optional(CONF_SOLAR_TODAY, description=sug(CONF_SOLAR_TODAY)): SENSOR,
        vol.Optional(CONF_SOLAR_TOMORROW, description=sug(CONF_SOLAR_TOMORROW)): SENSOR,
        vol.Required(CONF_CAPACITY, description=sug(CONF_CAPACITY)): _number(1, 40, 0.1, "kWh"),
        vol.Required(CONF_MARGIN, description=sug(CONF_MARGIN)): _number(0, 3, 0.1, "kWh"),
        vol.Required(CONF_PRICES, description=sug(CONF_PRICES)): selector.SelectSelector(selector.SelectSelectorConfig(
            options=[PRICES_RAW, PRICES_INCL, PRICES_ALL_IN], translation_key=CONF_PRICES, mode=selector.SelectSelectorMode.DROPDOWN)),
        vol.Required(CONF_STORAGE_FEE, description=sug(CONF_STORAGE_FEE)): _number(0, 0.5, "any", "EUR/kWh"),  # "any": NumberSelector rejects step < 0.001
        vol.Optional(CONF_CONTRACT_START, description=sug(CONF_CONTRACT_START)): selector.DateSelector(),
    }
    if expert:
        fields.update({
            vol.Required(CONF_FLANDERS, description=sug(CONF_FLANDERS)): selector.BooleanSelector(),
            vol.Required(CONF_CONTRACT_TYPE, description=sug(CONF_CONTRACT_TYPE)): selector.SelectSelector(selector.SelectSelectorConfig(
                options=CONTRACTS, translation_key=CONF_CONTRACT_TYPE, mode=selector.SelectSelectorMode.DROPDOWN)),
            vol.Required(CONF_TARIFF, description=sug(CONF_TARIFF)): selector.SelectSelector(selector.SelectSelectorConfig(
                options=TARIFFS, translation_key=CONF_TARIFF, mode=selector.SelectSelectorMode.DROPDOWN)),
            vol.Required(CONF_FEED_IN_PRICE, description=sug(CONF_FEED_IN_PRICE)): _number(0, 1, "any", "EUR/kWh"),
            vol.Required(CONF_PRICE_FIXED, description=sug(CONF_PRICE_FIXED)): _number(0, 2, "any", "EUR/kWh"),
            vol.Required(CONF_PRICE_DAY, description=sug(CONF_PRICE_DAY)): _number(0, 2, "any", "EUR/kWh"),
            vol.Required(CONF_PRICE_NIGHT, description=sug(CONF_PRICE_NIGHT)): _number(0, 2, "any", "EUR/kWh"),
            vol.Optional(CONF_NIGHT_FROM, description=sug(CONF_NIGHT_FROM)): _number(0, 23, 1, "h"),
            vol.Optional(CONF_NIGHT_TO, description=sug(CONF_NIGHT_TO)): _number(0, 23, 1, "h"),
            vol.Required(CONF_CAP_TARIFF, description=sug(CONF_CAP_TARIFF)): _number(0, 200, 0.01, "EUR/kW/jaar"),
            vol.Required(CONF_OWN_LIMIT, description=sug(CONF_OWN_LIMIT)): _number(0, 25, 0.1, "kW"),
            vol.Required(CONF_VAT, description=sug(CONF_VAT)): _number(0, 30, 1, "%"),
            vol.Required(CONF_FEED_IN_FEE, description=sug(CONF_FEED_IN_FEE)): _number(-0.5, 0.5, 0.001, "EUR/kWh"),
            vol.Required(CONF_FEED_IN_BONUS, description=sug(CONF_FEED_IN_BONUS)): _number(0, 50, 1, "%"),
            vol.Required(CONF_FEED_IN_FIXED, description=sug(CONF_FEED_IN_FIXED)): _number(0, 0.5, 0.001, "EUR/kWh"),
            vol.Required(CONF_BONUS_FROM, description=sug(CONF_BONUS_FROM)): _number(0, 23, 1, "h"),
            vol.Required(CONF_BONUS_TO, description=sug(CONF_BONUS_TO)): _number(1, 24, 1, "h"),
        })
    return vol.Schema(fields)


def _clean(user_input: dict[str, Any]) -> dict[str, Any]:
    out = dict(user_input)
    for k in (CONF_BONUS_FROM, CONF_BONUS_TO, CONF_NIGHT_FROM, CONF_NIGHT_TO):
        if k in out:
            out[k] = int(out[k])
    if CONF_OWN_LIMIT in out:
        out[CONF_OWN_LIMIT] = round(float(out[CONF_OWN_LIMIT]) * 1000)  # form is in kW, stored in W
    for k in (CONF_SENSOR_SOLAR, CONF_SENSOR_EV, CONF_SOLAR_TODAY, CONF_SOLAR_TOMORROW, CONF_CONTRACT_START):
        out.setdefault(k, "")
    return out


# ---- takeover from the YAML package (1.0.0-rc1/rc2) -----------------------------------------
OLD = {
    CONF_CAPACITY: "input_number.batterijplan_capaciteit",
    CONF_MARGIN: "input_number.batterijplan_marge",
    CONF_STORAGE_FEE: "input_number.batterijplan_opslag",
    CONF_PRICES: "input_select.batterijplan_hbc_prijzen",
    CONF_CONTRACT_START: "input_datetime.batterijplan_contract_start",
    CONF_SENSOR_NET: "input_text.batterijplan_sensor_net",
    CONF_SENSOR_SOLAR: "input_text.batterijplan_sensor_zon",
    CONF_SENSOR_BATTERY: "input_text.batterijplan_sensor_batterij",
    CONF_SENSOR_EV: "input_text.batterijplan_sensor_ev",
}
BAD = ("unknown", "unavailable", "none", "None", "")


def package_present(hass: HomeAssistant) -> bool:
    """True while the old package's helpers exist (as input_* helpers, not as this integration's entities)."""
    return hass.states.get("input_number.batterijplan_capaciteit") is not None


def read_package(hass: HomeAssistant) -> dict[str, Any]:
    """Settings, learned profile and counter of the old package, as one dict for the new entry."""
    values: dict[str, Any] = {}
    for key, eid in OLD.items():
        st = hass.states.get(eid)
        if st is None or st.state in BAD:
            continue
        if key in (CONF_CAPACITY, CONF_MARGIN, CONF_STORAGE_FEE):
            try:
                values[key] = float(st.state)
            except ValueError:
                continue
        elif key == CONF_CONTRACT_START:
            values[key] = st.state[:10]
        else:
            values[key] = st.state
    prof = hass.states.get("sensor.batterijplan_verbruiksprofiel")
    total = hass.states.get("sensor.batterijplan_meerwaarde")
    imp: dict[str, Any] = {}
    if prof is not None:
        imp["profile"] = dict(prof.attributes)
    if total is not None and total.state not in BAD:
        a = total.attributes
        try:
            imp["counter"] = {"total": float(total.state), "live": float(a.get("eur_live") or 0),
                              "schaduw": float(a.get("eur_schaduw") or 0), "sinds": str(a.get("sinds") or "")}
        except ValueError:
            pass
    rem = {}
    for cls, eid in (("duur", "input_text.batterijplan_hbc_duur"), ("gewoon", "input_text.batterijplan_hbc_gewoon"),
                     ("goedkoop", "input_text.batterijplan_hbc_goedkoop")):
        st = hass.states.get(eid)
        if st is not None and st.state not in BAD:
            rem[cls] = st.state
    imp["remembered"] = rem
    imp["live"] = False  # Live always starts off, also after taking over
    return {"settings": values, "import": imp}


class BatterijplanConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1
    MINOR_VERSION = 3  # 1.2: separate switch for public holidays (see async_migrate_entry); minor, so going back stays possible

    def __init__(self) -> None:
        self._values: dict[str, Any] = {}
        self._import: dict[str, Any] = {}

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN, raise_on_progress=False)  # a stuck earlier flow must not block
        self._abort_if_unique_id_configured()
        if package_present(self.hass):
            return self.async_show_menu(step_id="user", menu_options=["takeover", "setup"])
        return await self.async_step_setup()

    async def async_step_takeover(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Take over settings, learned consumption profile and counter from the package."""
        found = read_package(self.hass)
        self._values, self._import = found["settings"], found["import"]
        return await self.async_step_setup()

    async def async_step_setup(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            data = _clean(user_input)
            if data[CONF_SENSOR_NET] == data[CONF_SENSOR_BATTERY]:
                errors["base"] = "same_sensor"
            else:
                return self.async_create_entry(title="Batterijplan", data=self._new(data))
        return self.async_show_form(step_id="setup", data_schema=_schema(self._values, expert=False), errors=errors)

    def _new(self, form: dict[str, Any]) -> dict[str, Any]:
        """A fresh start gets the start values of the country; settings taken over from the package stay as they were (tax and purchase fee in one amount)."""
        if self._values or self._import:
            return {**to_store(DEFAULTS, (), ()), **form, **({"import": self._import} if self._import else {})}
        return for_new_install(form, self.hass.config.country, dt_util.now().year)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: Any) -> OptionsFlow:
        return BatterijplanOptionsFlow()


class BatterijplanOptionsFlow(OptionsFlow):
    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        current = {**DEFAULTS, **dict(self.config_entry.data), **dict(self.config_entry.options)}
        errors: dict[str, str] = {}
        if user_input is not None:
            data = _clean(user_input)
            if data[CONF_SENSOR_NET] == data[CONF_SENSOR_BATTERY]:
                errors["base"] = "same_sensor"
            else:
                known = {**self.config_entry.data, **self.config_entry.options}
                return self.async_create_entry(data=to_store({**current, **data}, known, {k for k, v in data.items() if v != current.get(k)}))
        return self.async_show_form(step_id="init", data_schema=_schema(current, expert=True, country=self.hass.config.country), errors=errors)
