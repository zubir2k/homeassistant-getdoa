"""Tests for the GetDoa config flow and options flow."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch

from getdoa import GetDoaConnectionError
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.getdoa.const import (
    CONF_LANGUAGE,
    CONF_UPDATE_INTERVAL,
    DOMAIN,
)


async def test_flow_user_success(hass: HomeAssistant, mock_doa) -> None:
    """Test successful user flow configuration."""
    with patch(
        "custom_components.getdoa.config_flow.GetDoaClient.async_get_random",
        new=AsyncMock(return_value=mock_doa),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "user"
        assert result["errors"] == {}

        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {CONF_LANGUAGE: "ms", CONF_UPDATE_INTERVAL: 6},
        )
        assert result["type"] is FlowResultType.CREATE_ENTRY
        assert result["title"] == "GetDoa"
        assert result["data"] == {
            CONF_LANGUAGE: "ms",
            CONF_UPDATE_INTERVAL: 6,
        }


async def test_flow_user_cannot_connect(hass: HomeAssistant) -> None:
    """Test user flow when connection fails."""
    with patch(
        "custom_components.getdoa.config_flow.GetDoaClient.async_get_random",
        new=AsyncMock(side_effect=GetDoaConnectionError("Timeout")),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        assert result["type"] is FlowResultType.FORM

        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {CONF_LANGUAGE: "en", CONF_UPDATE_INTERVAL: 4},
        )
        assert result["type"] is FlowResultType.FORM
        assert result["errors"] == {"base": "cannot_connect"}


async def test_flow_user_unknown_exception(hass: HomeAssistant) -> None:
    """Test user flow when an unexpected error occurs."""
    with patch(
        "custom_components.getdoa.config_flow.GetDoaClient.async_get_random",
        new=AsyncMock(side_effect=RuntimeError("Unexpected")),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {CONF_LANGUAGE: "en", CONF_UPDATE_INTERVAL: 4},
        )
        assert result["type"] is FlowResultType.FORM
        assert result["errors"] == {"base": "unknown"}


async def test_flow_single_instance_abort(hass: HomeAssistant, mock_doa) -> None:
    """Test that configuring a second instance aborts."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=DOMAIN,
        data={CONF_LANGUAGE: "en", CONF_UPDATE_INTERVAL: 4},
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.getdoa.config_flow.GetDoaClient.async_get_random",
        new=AsyncMock(return_value=mock_doa),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {CONF_LANGUAGE: "en", CONF_UPDATE_INTERVAL: 4},
        )
        assert result["type"] is FlowResultType.ABORT
        assert result["reason"] == "already_configured"


async def test_options_flow(hass: HomeAssistant) -> None:
    """Test options flow to update language and interval."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=DOMAIN,
        data={CONF_LANGUAGE: "en", CONF_UPDATE_INTERVAL: 4},
    )
    entry.add_to_hass(hass)

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "init"

    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {CONF_LANGUAGE: "ms", CONF_UPDATE_INTERVAL: 8},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {
        CONF_LANGUAGE: "ms",
        CONF_UPDATE_INTERVAL: 8,
    }
