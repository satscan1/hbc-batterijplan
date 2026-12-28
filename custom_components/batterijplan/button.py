"""Buttons of the contract part: a setting follows the country again (energy tax and purchase fee together)."""
from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import CONF_ENERGY_TAX, LAND_KEYS
from .coordinator import BatterijplanConfigEntry
from .entity import BatterijplanEntity


async def async_setup_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    async_add_entities([AutomaticButton(entry.runtime_data, key) for key in LAND_KEYS if key != CONF_ENERGY_TAX])


class AutomaticButton(BatterijplanEntity, ButtonEntity):
    """One setting back to the standard of the country; the contract window presses these.

    The button of the purchase fee takes the energy tax along: they were one amount in earlier versions, so one alone would count double or not
    at all. Hidden from the automatic dashboards, because the window already shows these choices."""

    _platform_domain = "button"
    _attr_icon = "mdi:restore"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_entity_registry_visible_default = False

    def __init__(self, coordinator, key: str) -> None:
        super().__init__(coordinator, f"batterijplan_{key}_automatisch")
        self._setting = key

    async def async_press(self) -> None:
        await self.coordinator.async_back_to_standard([self._setting])
