"""Switches: Live (steers HBC) and one per rule (default on)."""
from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import STATE_OFF, STATE_ON, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import (
    CONF_BONUS_AUTO, CONF_BONUS_BATTERY, CONF_BONUS_ON, CONF_BONUS_POSITIVE, CONF_EEG_NO_NEGATIVE, CONF_FEED_FOLLOWS, CONF_FLOOR_ON, CONF_NET_ON, CONF_SHOW_ALL,
    CONF_BATTERY_INVERT, CONF_FLANDERS, CONF_HOLIDAYS, CONF_WEEKEND, SWITCH_COLORS, SWITCH_FLANDERS, SWITCH_HBC_AUTO, SWITCH_LIVE, SWITCH_RULES,
)
from .coordinator import BatterijplanConfigEntry
from .entity import BatterijplanEntity


# the contract part of Batterijplan Pro (klus 5b): key, option, icon
CONTRACT_SWITCHES = (
    ("batterijplan_bonus_auto", CONF_BONUS_AUTO, "mdi:weather-sunset"),
    ("batterijplan_teruglever_volgt_beurs", CONF_FEED_FOLLOWS, "mdi:chart-line"),
    ("batterijplan_bonus_aan", CONF_BONUS_ON, "mdi:weather-sunny"),
    ("batterijplan_bonus_alleen_positief", CONF_BONUS_POSITIVE, "mdi:plus-circle-outline"),
    ("batterijplan_bonus_ook_batterij", CONF_BONUS_BATTERY, "mdi:home-battery"),
    ("batterijplan_teruglever_bodem_aan", CONF_FLOOR_ON, "mdi:format-vertical-align-bottom"),
    ("batterijplan_eeg_geen_bij_negatief", CONF_EEG_NO_NEGATIVE, "mdi:minus-circle-outline"),
    ("batterijplan_nettarief_aan", CONF_NET_ON, "mdi:transmission-tower"),
    ("batterijplan_alles_tonen", CONF_SHOW_ALL, "mdi:eye-outline"),
)


async def async_setup_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    c = entry.runtime_data
    async_add_entities([LiveSwitch(c), HbcAutoSwitch(c), FlandersSwitch(c), WeekendSwitch(c), HolidaySwitch(c), BatteryInvertSwitch(c), ColorsSwitch(c), *(SettingSwitch(c, *x) for x in CONTRACT_SWITCHES), *(RuleSwitch(c, rule, key) for rule, key in SWITCH_RULES.items())])


class LiveSwitch(BatterijplanEntity, SwitchEntity, RestoreEntity):
    _platform_domain = "switch"
    _attr_icon = "mdi:battery-sync"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, SWITCH_LIVE)

    @property
    def is_on(self) -> bool:
        return self.coordinator.live

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == STATE_ON:
            self.coordinator.live = True  # no restore of HBC modes at start: remembered modes are loaded from storage

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_live(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_live(False)


class HbcAutoSwitch(BatterijplanEntity, SwitchEntity, RestoreEntity):
    """Auto-adjust the HBC settings (cheapest hours, expensive hours, solar reserved for house) to the advice. Default off."""

    _platform_domain = "switch"
    _attr_icon = "mdi:tune-vertical"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, SWITCH_HBC_AUTO)

    @property
    def is_on(self) -> bool:
        return self.coordinator.hbc_auto

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == STATE_ON and not self.coordinator.hbc_auto:
            self.coordinator.hbc_auto = True  # remembered own values are loaded from storage; nothing is changed at start

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_hbc_auto(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_hbc_auto(False)


class RuleSwitch(BatterijplanEntity, SwitchEntity, RestoreEntity):
    _platform_domain = "switch"

    def __init__(self, coordinator, rule: str, key: str) -> None:
        super().__init__(coordinator, key)
        self._rule = rule
        self._attr_icon = {"laden": "mdi:transmission-tower-import", "ontladen": "mdi:battery-arrow-down",
                           "vasthouden": "mdi:battery-lock", "terugleveren": "mdi:transmission-tower-export",
                           "elk_kwartier": "mdi:clock-fast", "verkoopreserve": "mdi:battery-lock"}[rule]

    @property
    def is_on(self) -> bool:
        return self.coordinator.rules[self._rule]

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == STATE_OFF:
            self.coordinator.rules[self._rule] = False
        elif last is not None and last.state == STATE_ON:  # a rule that starts off (RULES_DEFAULT_OFF) comes back on
            self.coordinator.rules[self._rule] = True

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_rule(self._rule, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_rule(self._rule, False)


class FlandersSwitch(BatterijplanEntity, SwitchEntity):
    """Flemish capacity tariff (default off, independent of the Home Assistant country). Only this switch turns on the quarter
    calculation, the monthly peak, the capacity tariff, the own limit and the kW display. Stored in the options."""

    _platform_domain = "switch"
    _attr_icon = "mdi:transmission-tower"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, SWITCH_FLANDERS)

    @property
    def is_on(self) -> bool:
        return self.coordinator.flanders

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_FLANDERS, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_FLANDERS, False)


class WeekendSwitch(BatterijplanEntity, SwitchEntity):
    """Day/night contract: Saturday and Sunday count as off-peak all day. Default: on in the Netherlands and Belgium, off
    elsewhere. Stored in the options once you switch it yourself."""

    _platform_domain = "switch"
    _attr_icon = "mdi:calendar-weekend"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_dal_weekend")

    @property
    def is_on(self) -> bool:
        return self.coordinator.weekend_dal

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_WEEKEND, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_WEEKEND, False)


class BatteryInvertSwitch(BatterijplanEntity, SwitchEntity):
    """The battery sensor reports charging as +: Batterijplan reverses its sign everywhere. Default off."""

    _platform_domain = "switch"
    _attr_icon = "mdi:swap-vertical"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_batterij_teken_omdraaien")

    @property
    def is_on(self) -> bool:
        return bool(self.coordinator.settings.get(CONF_BATTERY_INVERT))

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_BATTERY_INVERT, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_BATTERY_INVERT, False)


class HolidaySwitch(BatterijplanEntity, SwitchEntity):
    """Day/night contract: recognised public holidays count as off-peak all day. Default: on in the Netherlands, off
    elsewhere. Stored in the options once you switch it yourself."""

    _platform_domain = "switch"
    _attr_icon = "mdi:calendar-star"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "batterijplan_dal_feestdagen")

    @property
    def is_on(self) -> bool:
        return self.coordinator.holidays_dal

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_HOLIDAYS, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(CONF_HOLIDAYS, False)


class ColorsSwitch(BatterijplanEntity, SwitchEntity, RestoreEntity):
    """Follow the colours of Home Assistant: the cards keep the colours of the theme instead of dark blue. Only for the
    screen, the plan does not use it. Default off."""

    _platform_domain = "switch"
    _attr_icon = "mdi:palette-outline"
    _attr_is_on = False

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, SWITCH_COLORS)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        self._attr_is_on = last is not None and last.state == STATE_ON

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._attr_is_on = True
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._attr_is_on = False
        self.async_write_ha_state()


class SettingSwitch(BatterijplanEntity, SwitchEntity):
    """A yes/no of the contract part, stored in the options."""

    _platform_domain = "switch"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator, key: str, option: str, icon: str) -> None:
        super().__init__(coordinator, key)
        self._option = option
        self._attr_icon = icon

    @property
    def is_on(self) -> bool:
        return bool(self.coordinator.settings_now().get(self._option))

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(self._option, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_setting(self._option, False)
