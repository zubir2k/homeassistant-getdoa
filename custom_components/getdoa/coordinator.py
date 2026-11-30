"""DataUpdateCoordinator for GetDoa."""

from __future__ import annotations

from datetime import timedelta
import logging
from typing import Any

from getdoa import Doa, GetDoaClient, GetDoaError

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    CONF_UPDATE_INTERVAL,
    DEFAULT_UPDATE_HOURS,
    DOMAIN,
)

_LOGGER = logging.getLogger(__name__)

type GetDoaConfigEntry = ConfigEntry[GetDoaCoordinator]


class GetDoaCoordinator(DataUpdateCoordinator[Doa]):
    """Coordinator that fetches a random Doa from GetDoa."""

    config_entry: GetDoaConfigEntry

    def __init__(self, hass: HomeAssistant, entry: GetDoaConfigEntry) -> None:
        """Initialize the GetDoa coordinator."""
        hours = entry.options.get(
            CONF_UPDATE_INTERVAL,
            entry.data.get(CONF_UPDATE_INTERVAL, DEFAULT_UPDATE_HOURS),
        )
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=timedelta(hours=int(hours)),
        )
        self.client = GetDoaClient(session=async_get_clientsession(hass))
        self._catalog: list[dict[str, Any]] | None = None

    async def async_get_catalog(self) -> list[dict[str, Any]]:
        """Return the cached list of all Doas for card search and category filtering."""
        if self._catalog is None:
            doas = await self.client.async_get_all()
            self._catalog = [
                {
                    "slug": d.slug,
                    "name_en": d.name_en,
                    "name_my": d.name_my,
                    "content": d.content,
                    "meaning_en": d.meaning_en,
                    "meaning_my": d.meaning_my,
                    "reference_en": d.reference_en,
                    "reference_my": d.reference_my,
                    "category_names": list(d.category_names),
                }
                for d in doas
            ]
        return self._catalog

    async def _async_update_data(self) -> Doa:
        """Fetch a random Doa from GetDoa."""
        try:
            return await self.client.async_get_random()
        except GetDoaError as err:
            raise UpdateFailed(f"Error fetching Doa from GetDoa: {err}") from err
