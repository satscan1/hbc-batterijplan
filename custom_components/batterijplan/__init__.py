"""HBC Batterijplan: a smarter layer on top of Home Battery Control (HBC) Dynamic.

Replaces the YAML package: plan rules, learning of the house consumption, value counter, steering of
HBC, the dashboard cards and a ready-made dashboard. Setup through a config flow.
"""
from __future__ import annotations

import hashlib
import logging
from pathlib import Path

from homeassistant.const import Platform
from homeassistant.core import Context, HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType

from homeassistant.helpers.storage import Store

from . import leveranciers
from .const import DOMAIN, FRONTEND_URL, HBC_SELL_RESERVE, OBSOLETE_ENTITIES, STORAGE_VERSION, pin_contract, pin_off_peak
from .contractprijs import to_store
from .coordinator import BatterijplanConfigEntry, BatterijplanCoordinator
from .panel import async_remove_dashboard, async_setup_dashboard

_LOGGER = logging.getLogger(__name__)
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
FRONTEND_DIR = Path(__file__).parent / "frontend"
CARDS = ("batterijplan-cards.js", "batterijplan-plan-card.js", "batterijplan-dag-card.js", "batterijplan-vandaag-cards.js", "batterijplan-capaciteit-card.js",
         "batterijplan-piek-cards.js", "batterijplan-instellingen-card.js", "batterijplan-meters-card.js", "batterijplan-contract-card.js")
PLATFORMS = [Platform.BUTTON, Platform.DATE, Platform.NUMBER, Platform.SELECT, Platform.SENSOR, Platform.SWITCH, Platform.TEXT]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """The cards on every page of the frontend (no dashboard resource needed)."""
    if "frontend" not in hass.config.components or getattr(hass, "http", None) is None:
        return True  # e.g. in tests
    from homeassistant.components.frontend import add_extra_js_url
    from homeassistant.components.http import StaticPathConfig

    await hass.http.async_register_static_paths([StaticPathConfig(FRONTEND_URL, str(FRONTEND_DIR), True)])
    versions = hass.data.setdefault(f"{DOMAIN}_kaarten", {})  # the cards compare these with the version the browser has loaded
    for name in CARDS:
        js = FRONTEND_DIR / name
        version = await hass.async_add_executor_job(lambda p=js: hashlib.sha256(p.read_bytes()).hexdigest()[:8])
        add_extra_js_url(hass, f"{FRONTEND_URL}/{name}?v={version}")
        versions[name] = version
    await async_setup_dashboard(hass)  # registered early, so it exists right after a restart
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> bool:
    """1.1 -> 1.2: weekend and public holidays get their own switch. Existing users keep exactly what applies now."""
    if entry.version == 1 and entry.minor_version < 2:
        hass.config_entries.async_update_entry(entry, options=pin_off_peak(dict(entry.data), dict(entry.options), hass.config.country),
                                               minor_version=2)
    if entry.version == 1 and entry.minor_version < 3:  # 1.2 -> 1.3: the contract part of Batterijplan Pro; the prices stay what they are
        hass.config_entries.async_update_entry(entry, options=pin_contract(dict(entry.options)), minor_version=3)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> bool:
    coordinator = BatterijplanCoordinator(hass, entry)
    mig = coordinator.migration_options()  # v1 / first dev builds: contract, country -> Flanders switch, trial mode dropped; nothing is lost
    if mig is not None:
        hass.config_entries.async_update_entry(entry, options=mig)
        coordinator.load_settings()
    nieuw = leveranciers.vouw(coordinator.settings, coordinator._today().isoformat())  # from 1-1-2027: the new values of the chosen supplier, once
    if nieuw:
        hass.config_entries.async_update_entry(entry, options=to_store({**coordinator.settings, **nieuw}, {**entry.data, **entry.options}, nieuw))
        coordinator.load_settings()
    _remove_obsolete_entities(hass, entry)
    coordinator.apply_takeover(entry.data.get("import"))
    if entry.data.get("import"):
        hass.config_entries.async_update_entry(entry, data={k: v for k, v in entry.data.items() if k != "import"})
    await coordinator.async_start()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    _restore_ids(hass, entry)
    entry.async_on_unload(async_at_started(hass, lambda _h: _restore_ids(hass, entry)))
    entry.async_on_unload(entry.add_update_listener(_settings_changed))
    await async_setup_dashboard(hass)  # first install: the dashboard could not be registered in async_setup yet
    return True


def _remove_obsolete_entities(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> None:
    """The country select and the trial-mode switch of the first dev builds are gone: remove them from the entity registry,
    so no orphan (restored / unavailable) entity is left behind."""
    reg = er.async_get(hass)
    for domain, key in OBSOLETE_ENTITIES:
        eid = reg.async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_{key}")
        if eid is not None:
            reg.async_remove(eid)
            _LOGGER.info("Batterijplan: removed obsolete entity %s", eid)


def _restore_ids(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> None:
    """Keep the entity ids plain (``sensor.batterijplan_lading``, never doubled).

    While the old YAML package still owns a plain id, Home Assistant falls back to a doubled id
    (``sensor.batterijplan_batterijplan_lading``) or a ``_2`` id. A doubled id is corrected to the
    ``_2`` form; when the plain id is free (package removed) the entity gets it back, so cards and
    history keep working. Only doubled and ``_2`` ids are touched: an id the user chose is left alone."""
    reg = er.async_get(hass)

    def free(eid: str) -> bool:
        return reg.async_get(eid) is None and hass.states.get(eid) is None

    for ent in er.async_entries_for_config_entry(reg, entry.entry_id):
        key = ent.unique_id.removeprefix(f"{entry.entry_id}_")
        wanted = f"{ent.domain}.{key}"
        alt = f"{wanted}_2"
        doubled = f"{ent.domain}.{DOMAIN}_{key}" if key != DOMAIN else None
        if ent.entity_id == wanted or ent.entity_id not in (alt, doubled):
            continue
        if free(wanted):
            reg.async_update_entity(ent.entity_id, new_entity_id=wanted)
        elif ent.entity_id == doubled and free(alt):
            reg.async_update_entity(ent.entity_id, new_entity_id=alt)


async def _settings_changed(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> None:
    """Options saved (form or entity): new values in, recalculate. Changing the source sensors needs a reload."""
    c = entry.runtime_data
    old = {k: c.settings.get(k) for k in c.source_keys}
    c.load_settings()
    c._read_own_sell()  # another sensor for the feed-in price: use it right away
    if any(old[k] != c.settings.get(k) for k in c.source_keys):
        await hass.config_entries.async_reload(entry.entry_id)
        return
    if c.settings_need_apply():
        hass.async_create_task(c.async_settings_applied())  # strategy and HBC limit follow contract / Flanders switch / own limit
    c.async_set_updated_data(c._build_data())
    c.request_recalculate()


async def async_unload_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    entry.runtime_data.async_stop()  # timers and listeners go only when the platforms really unloaded
    return True


async def async_remove_entry(hass: HomeAssistant, entry: BatterijplanConfigEntry) -> None:
    """Integration removed: its dashboard goes too (a reload keeps it), and HBC's 'Keep energy in reserve' gets your own value
    back when Batterijplan still owned it (2.0.0, sell reserve). Never on unload: that also happens at every restart."""
    async_remove_dashboard(hass)
    try:
        data = await Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}").async_load() or {}
        orig = data.get("sell_orig")
        if isinstance(orig, (int, float)) and hass.states.get(HBC_SELL_RESERVE) is not None:
            await hass.services.async_call("input_number", "set_value", {"entity_id": HBC_SELL_RESERVE, "value": orig},
                                           blocking=True, context=Context())
    except Exception:  # noqa: BLE001 - removing the integration must never fail on this
        _LOGGER.warning("Batterijplan: could not give HBC 'Keep energy in reserve' back", exc_info=True)
