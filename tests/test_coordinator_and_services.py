"""Tests for GetDoa coordinator, sensors, buttons, and services."""
from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock, patch

from getdoa import Doa, GetDoaConnectionError
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.getdoa.const import (
    CONF_LANGUAGE,
    CONF_UPDATE_INTERVAL,
    DOMAIN,
    SERVICE_REFRESH,
)


@pytest.fixture
def mock_doas_catalog(mock_doa):
    doa2 = Doa(
        slug="doa-selepas-makan",
        name_en="Supplication after eating",
        name_my="Doa selepas makan",
        content="الْحَمْدُ لِلَّهِ",
        meaning_en="All praise is due to Allah",
        meaning_my="Segala puji bagi Allah",
        reference_en="At-Tirmidhi",
        reference_my="Tirmizi",
        description_en="Said after meals",
        description_my="Dibaca selepas makan",
        context_en="Daily life",
        context_my="Kehidupan harian",
        category_names=["Daily Life", "Food"],
    )
    return [mock_doa, doa2]


async def _setup_integration(
    hass: HomeAssistant, mock_doa, language: str = "en"
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=DOMAIN,
        data={CONF_LANGUAGE: language, CONF_UPDATE_INTERVAL: 4},
        title="GetDoa",
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.getdoa.coordinator.GetDoaClient.async_get_random",
        new=AsyncMock(return_value=mock_doa),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    return entry


async def test_setup_entities(hass: HomeAssistant, mock_doa) -> None:
    """Test setup creates sensor and button entities."""
    entry = await _setup_integration(hass, mock_doa, language="en")
    registry = er.async_get(hass)

    sensor_entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_getdoa")
    assert sensor_entity_id is not None
    state = hass.states.get(sensor_entity_id)
    assert state is not None
    assert state.state == mock_doa.name_en
    assert state.attributes["meaning_en"] == mock_doa.meaning_en
    assert state.attributes["slug"] == mock_doa.slug
    assert state.attributes["url"] == f"https://getdoa.com/doa/{mock_doa.slug}"

    button_entity_id = registry.async_get_entity_id("button", DOMAIN, f"{entry.entry_id}_refresh")
    assert button_entity_id is not None


async def test_sensor_malay_language(hass: HomeAssistant, mock_doa) -> None:
    """Test sensor state uses Malay title when language is ms."""
    entry = await _setup_integration(hass, mock_doa, language="ms")
    registry = er.async_get(hass)

    sensor_entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_getdoa")
    state = hass.states.get(sensor_entity_id)
    assert state is not None
    assert state.state == mock_doa.name_my
    assert state.attributes["language"] == "ms"


async def test_button_press(hass: HomeAssistant, mock_doa) -> None:
    """Test refresh button press requests coordinator refresh."""
    entry = await _setup_integration(hass, mock_doa)
    registry = er.async_get(hass)
    button_entity_id = registry.async_get_entity_id("button", DOMAIN, f"{entry.entry_id}_refresh")

    with patch(
        "custom_components.getdoa.coordinator.GetDoaClient.async_get_random",
        new=AsyncMock(return_value=mock_doa),
    ) as mock_refresh:
        await hass.services.async_call(
            "button", "press", {"entity_id": button_entity_id}, blocking=True
        )
        assert mock_refresh.call_count >= 1


async def test_service_refresh_filtered(hass: HomeAssistant, mock_doa, mock_doas_catalog) -> None:
    """Test getdoa.refresh service with filters."""
    entry = await _setup_integration(hass, mock_doa)

    with patch(
        "custom_components.getdoa.coordinator.GetDoaClient.async_get_all",
        new=AsyncMock(return_value=mock_doas_catalog),
    ):
        # Refresh by slug
        await hass.services.async_call(
            DOMAIN,
            SERVICE_REFRESH,
            {"slug": "doa-selepas-makan"},
            blocking=True,
        )
        sensor_entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_getdoa")
        sensor_state = hass.states.get(sensor_entity_id)
        assert sensor_state is not None
        assert sensor_state.attributes["slug"] == "doa-selepas-makan"

        # Refresh with non-matching filter raises HomeAssistantError
        with pytest.raises(HomeAssistantError):
            await hass.services.async_call(
                DOMAIN,
                SERVICE_REFRESH,
                {"slug": "non-existent-doa"},
                blocking=True,
            )


async def test_websocket_catalog(hass: HomeAssistant, mock_doa, mock_doas_catalog) -> None:
    """Test getdoa/list websocket command handler."""
    await _setup_integration(hass, mock_doa)

    connection = MagicMock()
    with patch(
        "custom_components.getdoa.coordinator.GetDoaClient.async_get_all",
        new=AsyncMock(return_value=mock_doas_catalog),
    ):
        from custom_components.getdoa import ws_get_doa_list

        ws_get_doa_list(hass, connection, {"id": 1, "type": f"{DOMAIN}/list"})
        await hass.async_block_till_done()

        assert connection.send_result.call_count == 1
        call_args = connection.send_result.call_args[0]
        assert call_args[0] == 1
        result = call_args[1]
        assert len(result["items"]) == 2
        assert "Daily Life" in result["categories"]
