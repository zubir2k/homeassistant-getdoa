"""Constants for the GetDoa integration."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "getdoa"
VERSION: Final = "0.2.5"

BASE_URL: Final = "https://getdoa.com"
REFERRAL_URL: Final = "https://getdoa.com?ref=GSUC97"
ATTRIBUTION: Final = "Data provided by GetDoa (getdoa.com)"

CONF_LANGUAGE: Final = "language"
CONF_UPDATE_INTERVAL: Final = "update_interval"

DEFAULT_LANGUAGE: Final = "en"
DEFAULT_UPDATE_HOURS: Final = 6
LANGUAGES: Final = ["en", "ms"]

SERVICE_REFRESH: Final = "refresh"
STATE_MAX_LEN: Final = 255
