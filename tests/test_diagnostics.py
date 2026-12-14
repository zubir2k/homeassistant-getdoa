"""Tests for GetDoa diagnostics."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.getdoa.const import CONF_LANGUAGE, DOMAIN
from custom_components.getdoa.diagnostics import (
    async_get_config_entry_diagnostics,
)


async def test_diagnostics_returns_current_doa(hass: HomeAssistant, mock_doa) -> None:
    """Test diagnostics includes config entry metadata and current doa."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=DOMAIN,
        data={CONF_LANGUAGE: "en"},
        title="GetDoa",
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.getdoa.coordinator.GetDoaClient.async_get_random",
        new=AsyncMock(return_value=mock_doa),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    diag = await async_get_config_entry_diagnostics(hass, entry)

    assert diag["entry"]["data"][CONF_LANGUAGE] == "en"
    assert diag["current_doa"] is not None
    assert diag["current_doa"]["slug"] == mock_doa.slug
    assert diag["catalog_cached"] is False
    assert diag["catalog_count"] == 0
