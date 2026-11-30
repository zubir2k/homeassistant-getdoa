"""Button platform for GetDoa."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, REFERRAL_URL
from .coordinator import GetDoaConfigEntry, GetDoaCoordinator

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: GetDoaConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up GetDoa button from a config entry."""
    async_add_entities([GetDoaRefreshButton(entry.runtime_data)])


class GetDoaRefreshButton(CoordinatorEntity[GetDoaCoordinator], ButtonEntity):
    """Button to fetch a new random Doa immediately."""

    _attr_has_entity_name = True
    _attr_translation_key = "refresh"

    def __init__(self, coordinator: GetDoaCoordinator) -> None:
        """Initialize the refresh button."""
        super().__init__(coordinator)
        entry_id = coordinator.config_entry.entry_id
        self._attr_unique_id = f"{entry_id}_refresh"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry_id)},
            name="GetDoa",
            manufacturer="GetDoa",
            entry_type=DeviceEntryType.SERVICE,
            configuration_url=REFERRAL_URL,
        )

    async def async_press(self) -> None:
        """Trigger an immediate Doa refresh."""
        await self.coordinator.async_request_refresh()
