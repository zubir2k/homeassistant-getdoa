"""The GetDoa integration."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .card_registration import async_register_card, async_unregister_card
from .const import DOMAIN, SERVICE_REFRESH
from .coordinator import GetDoaConfigEntry, GetDoaCoordinator

PLATFORMS: list[Platform] = [Platform.BUTTON, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the integration's services and card once."""

    async def handle_refresh(call: ServiceCall) -> None:
        """Fetch a new Doa (optionally filtered by category, slug, or search)."""
        category = call.data.get("category")
        slug = call.data.get("slug")
        search = call.data.get("search")
        _LOGGER.debug(
            "Manual GetDoa refresh requested (category=%s, slug=%s, search=%s)",
            category,
            slug,
            search,
        )
        for entry in hass.config_entries.async_entries(DOMAIN):
            if entry.state is ConfigEntryState.LOADED:
                try:
                    await entry.runtime_data.async_refresh_filtered(
                        category=category,
                        slug=slug,
                        search=search,
                    )
                except Exception as err:
                    raise HomeAssistantError(
                        translation_domain=DOMAIN,
                        translation_key="refresh_failed",
                        translation_placeholders={"error": str(err)},
                    ) from err

    hass.services.async_register(
        DOMAIN,
        SERVICE_REFRESH,
        handle_refresh,
        schema=vol.Schema(
            {
                vol.Optional("category"): cv.string,
                vol.Optional("slug"): cv.string,
                vol.Optional("search"): cv.string,
            }
        ),
    )
    websocket_api.async_register_command(hass, ws_get_doa_list)
    await async_register_card(hass)
    return True


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/list"})
@websocket_api.async_response
async def ws_get_doa_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the full Doa catalog and sorted categories to the frontend."""
    entries = [
        e for e in hass.config_entries.async_entries(DOMAIN)
        if e.state is ConfigEntryState.LOADED
    ]
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "GetDoa integration is not loaded")
        return

    try:
        items = await entries[0].runtime_data.async_get_catalog()
    except Exception as err:
        connection.send_error(msg["id"], "fetch_failed", str(err))
        return

    categories = sorted({cat for item in items for cat in item.get("category_names", [])})
    connection.send_result(msg["id"], {"items": items, "categories": categories})


async def async_setup_entry(hass: HomeAssistant, entry: GetDoaConfigEntry) -> bool:
    """Set up GetDoa from a config entry."""
    await async_register_card(hass)

    coordinator = GetDoaCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_options_updated(hass: HomeAssistant, entry: GetDoaConfigEntry) -> None:
    """Reload when options change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: GetDoaConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: GetDoaConfigEntry) -> None:
    """Remove the card resource when the integration is removed."""
    await async_unregister_card(hass)
