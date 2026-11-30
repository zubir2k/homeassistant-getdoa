"""Diagnostics support for GetDoa."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .coordinator import GetDoaConfigEntry

TO_REDACT: set[str] = set()


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: GetDoaConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    doa = coordinator.data
    return {
        "entry": async_redact_data(
            {
                "entry_id": entry.entry_id,
                "data": dict(entry.data),
                "options": dict(entry.options),
            },
            TO_REDACT,
        ),
        "current_doa": doa.to_dict() if doa else None,
        "catalog_cached": coordinator._catalog is not None,
        "catalog_count": len(coordinator._catalog) if coordinator._catalog else 0,
    }
