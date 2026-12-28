"""Select setting: are the HBC prices raw exchange prices or all-in prices?"""
from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    BONUS_YEARS, CONF_BONUS_YEAR, CONF_CONTRACT_TYPE, CONF_FEED_BASIS, CONF_FIXED_KIND, CONF_NIGHT_FROM, CONF_NIGHT_TO, CONF_PRICE_COUNTRY, CONF_PRICES, CONF_TARIFF, CONTRACTS, COUNTRY_AUTO,
    DAL_AUTO, DAL_OPTIONS, FEED_BASES, FIXED_KINDS, PRICE_COUNTRIES, PRICES_ALL_IN, PRICES_INCL, PRICES_RAW, TARIFFS,
)
from .coordinator import BatterijplanConfigEntry
from .entity import BatterijplanEntity


# the contract part of Batterijplan Pro (klus 5b): key, option, icon, choices
SELECTS = (
    ("batterijplan_prijs_land", CONF_PRICE_COUNTRY, "mdi:flag-outline", (COUNTRY_AUTO, *PRICE_COUNTRIES)),
    ("batterijplan_vast_soort", CONF_FIXED_KIND, "mdi:file-document-outline", FIXED_KINDS),
    ("batterijplan_teruglever_basis", CONF_FEED_BASIS, "mdi:transmission-tower-export", FEED_BASES),
    ("batterijplan_bonus_jaar", CONF_BONUS_YEAR, "mdi:calendar", BONUS_YEARS),
)


async def async_setup_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    c = entry.runtime_data
    async_add_entities([PricesSelect(c), ContractSelect(c), TariffSelect(c), *(SettingSelect(c, *s) for s in SELECTS),
                        OffPeakSelect(c, "batterijplan_daluren_van", CONF_NIGHT_FROM, "mdi:weather-night"), OffPeakSelect(c, "batterijplan_daluren_tot", CONF_NIGHT_TO, "mdi:weather-sunset-up")])


class PricesSelect(BatterijplanEntity, SelectEntity):
    _platform_domain = "select"
    _attr_options = [PRICES_RAW, PRICES_INCL, PRICES_ALL_IN]
    _attr_icon = "mdi:currency-eur"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_hbc_prijzen")

    @property
    def current_option(self) -> str:
        return self.coordinator.settings[CONF_PRICES]

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_setting(CONF_PRICES, option)


class ContractSelect(BatterijplanEntity, SelectEntity):
    """Step 1 of the contract, independent of the country: Fixed or Dynamic."""

    _platform_domain = "select"
    _attr_options = list(CONTRACTS)
    _attr_icon = "mdi:file-document-edit-outline"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_contract_soort")

    @property
    def current_option(self) -> str:
        return self.coordinator.contract_kind

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_setting(CONF_CONTRACT_TYPE, option)


class TariffSelect(BatterijplanEntity, SelectEntity):
    """Step 2, only with a Fixed contract: single rate (enkel) or dual rate (dubbel: normal / off-peak)."""

    _platform_domain = "select"
    _attr_options = list(TARIFFS)
    _attr_icon = "mdi:clock-time-eight-outline"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_tarief")

    @property
    def current_option(self) -> str:
        return self.coordinator.tariff

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_setting(CONF_TARIFF, option)


class SettingSelect(BatterijplanEntity, SelectEntity):
    """A choice of the contract part, stored in the options."""

    _platform_domain = "select"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator, key: str, option: str, icon: str, choices) -> None:
        super().__init__(coordinator, key)
        self._option = option
        self._attr_icon = icon
        self._attr_options = list(choices)

    @property
    def current_option(self) -> str:
        v = str(self.coordinator.settings_now().get(self._option) or "")
        return v if v in self._attr_options else self._attr_options[0]

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_setting(self._option, option)


class OffPeakSelect(SettingSelect):
    """Off-peak from / to: automatic (the hours of the country) or an hour. The same setting as the numbers Night begins / ends."""

    def __init__(self, coordinator, key: str, option: str, icon: str) -> None:
        super().__init__(coordinator, key, option, icon, DAL_OPTIONS)

    @property
    def current_option(self) -> str:
        v = self.coordinator.settings.get(self._option)
        return DAL_AUTO if v is None else f"{int(v) % 24:02d}"

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_setting(self._option, None if option == DAL_AUTO else int(option))
