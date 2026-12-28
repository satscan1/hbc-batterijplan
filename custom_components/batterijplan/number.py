"""Number settings, stored in the config entry options."""
from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    CONF_CAP_TARIFF, CONF_CAPACITY, CONF_FEED_IN_BONUS, CONF_FEED_IN_FEE, CONF_MARGIN, CONF_OWN_LIMIT, CONF_PRICE_DAY,
    CONF_BONUS_CAP_KWH, CONF_BONUS_CAP_PRICE, CONF_BONUS_FROM, CONF_BONUS_TO, CONF_ENERGY_TAX, CONF_FEE_ABOVE, CONF_FEE_TIER_KWH, CONF_FEED_ADD_CT, CONF_FEED_FACTOR,
    CONF_FEED_IN_FIXED, CONF_FEED_IN_MARKUP, CONF_FEED_MONTHLY, CONF_FEED_START_KWH, CONF_FIXED_FEE, CONF_FLOOR, CONF_NET_FROM, CONF_NET_HIGH, CONF_NET_LOW, CONF_NET_TO,
    CONF_PRICE_FACTOR, CONF_PRICE_FACTOR_FEED,
    CONF_FEED_IN_PRICE, CONF_NIGHT_FROM, CONF_NIGHT_TO, CONF_PRICE_FIXED, CONF_PRICE_NIGHT, CONF_STORAGE_FEE, CONF_VAT,
)
from .coordinator import BatterijplanConfigEntry
from .entity import BatterijplanEntity


@dataclass(frozen=True)
class Spec:
    key: str  # entity key = object id
    option: str  # key in the options
    minimum: float
    maximum: float
    step: float
    unit: str
    icon: str
    scale: float = 1.0  # shown value = stored value / scale (own limit: stored in W, shown in kW)


SPECS = (
    Spec("batterijplan_capaciteit", CONF_CAPACITY, 0, 40, 0.1, "kWh", "mdi:battery-high"),
    Spec("batterijplan_marge", CONF_MARGIN, 0, 3, 0.1, "kWh", "mdi:shield-half-full"),
    Spec("batterijplan_opslag", CONF_STORAGE_FEE, 0, 0.5, 0.00001, "EUR/kWh", "mdi:cash-plus"),
    Spec("batterijplan_btw", CONF_VAT, 0, 30, 0.5, "%", "mdi:percent"),
    Spec("batterijplan_teruglever_toeslag", CONF_FEED_IN_FEE, -0.5, 0.5, 0.00001, "EUR/kWh", "mdi:transmission-tower-export"),
    Spec("batterijplan_teruglever_bonus", CONF_FEED_IN_BONUS, 0, 50, 1, "%", "mdi:weather-sunny"),
    Spec("batterijplan_prijs_vast", CONF_PRICE_FIXED, 0, 2, 0.00001, "EUR/kWh", "mdi:currency-eur"),
    Spec("batterijplan_prijs_dag", CONF_PRICE_DAY, 0, 2, 0.00001, "EUR/kWh", "mdi:weather-sunny"),
    Spec("batterijplan_prijs_nacht", CONF_PRICE_NIGHT, 0, 2, 0.00001, "EUR/kWh", "mdi:weather-night"),
    Spec("batterijplan_nacht_van", CONF_NIGHT_FROM, 0, 23, 1, "h", "mdi:weather-night"),
    Spec("batterijplan_nacht_tot", CONF_NIGHT_TO, 0, 23, 1, "h", "mdi:weather-sunset-up"),
    Spec("batterijplan_capaciteitstarief", CONF_CAP_TARIFF, 0, 200, 0.01, "EUR/kW/jaar", "mdi:transmission-tower"),
    Spec("batterijplan_eigen_grens", CONF_OWN_LIMIT, 0, 25, 0.1, "kW", "mdi:speedometer", scale=1000),
    Spec("batterijplan_terugleverprijs", CONF_FEED_IN_PRICE, 0, 1, 0.00001, "EUR/kWh", "mdi:transmission-tower-export"),
    # the contract part of Batterijplan Pro (klus 5b)
    Spec("batterijplan_energiebelasting", CONF_ENERGY_TAX, 0, 0.5, 0.00001, "EUR/kWh", "mdi:bank"),
    Spec("batterijplan_marktprijs_factor", CONF_PRICE_FACTOR, 0, 3, 0.001, "x", "mdi:close"),
    Spec("batterijplan_marktprijs_factor_terug", CONF_PRICE_FACTOR_FEED, 0, 3, 0.001, "x", "mdi:close"),
    Spec("batterijplan_teruglever_opslag_pct", CONF_FEED_IN_MARKUP, -50, 100, 0.1, "%", "mdi:percent"),
    Spec("batterijplan_bonus_van", CONF_BONUS_FROM, 0, 23, 1, "h", "mdi:weather-sunset-up"),
    Spec("batterijplan_bonus_tot", CONF_BONUS_TO, 1, 24, 1, "h", "mdi:weather-sunset-down"),
    Spec("batterijplan_teruglever_vast", CONF_FEED_IN_FIXED, 0, 0.5, 0.001, "EUR/kWh", "mdi:transmission-tower-export"),
    Spec("batterijplan_teruglever_maandindex", CONF_FEED_MONTHLY, 0, 1, 0.0001, "EUR/kWh", "mdi:calendar-month"),
    Spec("batterijplan_toeslag_trap_kwh", CONF_FEE_TIER_KWH, 0, 100000, 10, "kWh", "mdi:stairs"),
    Spec("batterijplan_toeslag_boven", CONF_FEE_ABOVE, -0.5, 0.5, 0.00001, "EUR/kWh", "mdi:stairs-up"),
    Spec("batterijplan_teruglever_factor", CONF_FEED_FACTOR, 0, 3, 0.01, "x", "mdi:close"),
    Spec("batterijplan_teruglever_opslag_ct", CONF_FEED_ADD_CT, -50, 50, 0.001, "ct/kWh", "mdi:plus-minus"),
    Spec("batterijplan_bonus_max_kwh", CONF_BONUS_CAP_KWH, 0, 100000, 10, "kWh", "mdi:counter"),
    Spec("batterijplan_bonus_max_basis", CONF_BONUS_CAP_PRICE, 0, 1, 0.001, "EUR/kWh", "mdi:format-vertical-align-top"),
    Spec("batterijplan_teruglever_bodem", CONF_FLOOR, -0.5, 0.5, 0.001, "EUR/kWh", "mdi:format-vertical-align-bottom"),
    Spec("batterijplan_teruglever_beginstand_kwh", CONF_FEED_START_KWH, 0, 100000, 1, "kWh", "mdi:counter"),
    Spec("batterijplan_nettarief_hoog", CONF_NET_HIGH, 0, 0.5, 0.00001, "EUR/kWh", "mdi:transmission-tower"),
    Spec("batterijplan_nettarief_laag", CONF_NET_LOW, 0, 0.5, 0.00001, "EUR/kWh", "mdi:transmission-tower"),
    Spec("batterijplan_nettarief_van", CONF_NET_FROM, 0, 23, 1, "h", "mdi:clock-start"),
    Spec("batterijplan_nettarief_tot", CONF_NET_TO, 1, 24, 1, "h", "mdi:clock-end"),
    Spec("batterijplan_vaste_kosten_maand", CONF_FIXED_FEE, 0, 200, 0.01, "EUR", "mdi:calendar-month"),
)


async def async_setup_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    async_add_entities(SettingNumber(entry.runtime_data, s) for s in SPECS)


class SettingNumber(BatterijplanEntity, NumberEntity):
    _platform_domain = "number"
    _attr_mode = NumberMode.BOX
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator, spec: Spec) -> None:
        super().__init__(coordinator, spec.key)
        self._spec = spec
        self._attr_native_min_value = spec.minimum
        self._attr_native_max_value = spec.maximum
        self._attr_native_step = spec.step
        self._attr_native_unit_of_measurement = spec.unit
        self._attr_icon = spec.icon

    @property
    def native_value(self) -> float:
        if self._spec.option in (CONF_NIGHT_FROM, CONF_NIGHT_TO):  # not set yet: the country default (NL 23-07, BE 22-07)
            return float(self.coordinator.night_hours()[0 if self._spec.option == CONF_NIGHT_FROM else 1])
        if self._spec.option == CONF_ENERGY_TAX:  # not your own value: the amount of this year from the table
            return round(self.coordinator.energy_tax_now(), 6)
        return round(float(self.coordinator.settings_now()[self._spec.option] or 0) / self._spec.scale, 6)

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_setting(self._spec.option, round(float(value) * self._spec.scale, 6))
