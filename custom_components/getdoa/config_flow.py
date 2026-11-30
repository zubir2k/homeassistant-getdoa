"""Config flow for GetDoa integration."""

from __future__ import annotations

import logging
from typing import Any

from getdoa import GetDoaClient, GetDoaError
import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .const import (
    CONF_LANGUAGE,
    CONF_UPDATE_INTERVAL,
    DEFAULT_LANGUAGE,
    DEFAULT_UPDATE_HOURS,
    DOMAIN,
    LANGUAGES,
)

_LOGGER = logging.getLogger(__name__)


def _build_schema(language: str, hours: int) -> vol.Schema:
    """Build the config/options schema."""
    return vol.Schema(
        {
            vol.Required(CONF_LANGUAGE, default=language): SelectSelector(
                SelectSelectorConfig(
                    options=LANGUAGES,
                    translation_key="language",
                    mode=SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(CONF_UPDATE_INTERVAL, default=hours): NumberSelector(
                NumberSelectorConfig(
                    min=1,
                    max=24,
                    step=1,
                    unit_of_measurement="h",
                    mode=NumberSelectorMode.BOX,
                )
            ),
        }
    )


class GetDoaConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for GetDoa."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle the initial step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            await self.async_set_unique_id(DOMAIN)
            self._abort_if_unique_id_configured()

            client = GetDoaClient(session=async_get_clientsession(self.hass))
            try:
                await client.async_get_random()
            except GetDoaError:
                errors["base"] = "cannot_connect"
            except Exception:
                _LOGGER.exception("Unexpected exception connecting to GetDoa")
                errors["base"] = "unknown"
            else:
                return self.async_create_entry(
                    title="GetDoa",
                    data={
                        CONF_LANGUAGE: user_input[CONF_LANGUAGE],
                        CONF_UPDATE_INTERVAL: int(user_input[CONF_UPDATE_INTERVAL]),
                    },
                )

        return self.async_show_form(
            step_id="user",
            data_schema=_build_schema(DEFAULT_LANGUAGE, DEFAULT_UPDATE_HOURS),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> GetDoaOptionsFlow:
        """Return the options flow."""
        return GetDoaOptionsFlow()


class GetDoaOptionsFlow(OptionsFlow):
    """Handle options flow for GetDoa."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Manage the options."""
        if user_input is not None:
            return self.async_create_entry(
                title="",
                data={
                    CONF_LANGUAGE: user_input[CONF_LANGUAGE],
                    CONF_UPDATE_INTERVAL: int(user_input[CONF_UPDATE_INTERVAL]),
                },
            )

        current_lang = self.config_entry.options.get(
            CONF_LANGUAGE,
            self.config_entry.data.get(CONF_LANGUAGE, DEFAULT_LANGUAGE),
        )
        current_hours = int(
            self.config_entry.options.get(
                CONF_UPDATE_INTERVAL,
                self.config_entry.data.get(CONF_UPDATE_INTERVAL, DEFAULT_UPDATE_HOURS),
            )
        )

        return self.async_show_form(
            step_id="init",
            data_schema=_build_schema(current_lang, current_hours),
        )
