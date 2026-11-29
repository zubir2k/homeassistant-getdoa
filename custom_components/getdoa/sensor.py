"""Sensor platform for GetDoa."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    ATTRIBUTION,
    BASE_URL,
    CONF_LANGUAGE,
    DEFAULT_LANGUAGE,
    DOMAIN,
    STATE_MAX_LEN,
)
from .coordinator import GetDoaConfigEntry, GetDoaCoordinator

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: GetDoaConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up GetDoa sensor from a config entry."""
    async_add_entities([GetDoaSensor(entry.runtime_data)])


class GetDoaSensor(CoordinatorEntity[GetDoaCoordinator], SensorEntity):
    """Sensor representing the current Doa from GetDoa."""

    _attr_has_entity_name = True
    _attr_translation_key = "getdoa"
    _attr_name = None
    _attr_attribution = ATTRIBUTION
    _unrecorded_attributes = frozenset(
        {
            "content",
            "meaning_en",
            "meaning_my",
            "reference_en",
            "reference_my",
            "description_en",
            "description_my",
            "context_en",
            "context_my",
            "category_names",
        }
    )

    def __init__(self, coordinator: GetDoaCoordinator) -> None:
        """Initialize the GetDoa sensor."""
        super().__init__(coordinator)
        entry_id = coordinator.config_entry.entry_id
        self._attr_unique_id = f"{entry_id}_getdoa"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry_id)},
            name="GetDoa",
            manufacturer="GetDoa",
            entry_type=DeviceEntryType.SERVICE,
            configuration_url=BASE_URL,
        )

    def _language(self) -> str:
        """Return configured language ('en' or 'ms')."""
        entry = self.coordinator.config_entry
        return entry.options.get(
            CONF_LANGUAGE,
            entry.data.get(CONF_LANGUAGE, DEFAULT_LANGUAGE),
        )

    @property
    def native_value(self) -> str:
        """Return the Doa title in the configured language."""
        doa = self.coordinator.data
        title = doa.name_my if self._language() == "ms" else doa.name_en
        if not title:
            title = doa.name_en or doa.name_my or doa.slug
        return title[:STATE_MAX_LEN]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return full bilingual Doa details as attributes."""
        doa = self.coordinator.data
        return {
            "slug": doa.slug,
            "language": self._language(),
            "name_en": doa.name_en,
            "name_my": doa.name_my,
            "content": doa.content,
            "meaning_en": doa.meaning_en,
            "meaning_my": doa.meaning_my,
            "reference_en": doa.reference_en,
            "reference_my": doa.reference_my,
            "category_names": list(doa.category_names),
            "description_en": doa.description_en,
            "description_my": doa.description_my,
            "context_en": doa.context_en,
            "context_my": doa.context_my,
            "url": f"{BASE_URL}/doa/{doa.slug}" if doa.slug else BASE_URL,
        }
