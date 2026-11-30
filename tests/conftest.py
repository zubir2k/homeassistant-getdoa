"""Fixtures for GetDoa tests."""
try:
    import pycares

    if hasattr(pycares, "_shutdown_manager"):
        pycares._shutdown_manager.start()
    else:
        pycares.Channel()
except Exception:
    pass

from unittest.mock import AsyncMock, patch

import pytest

try:
    from getdoa import Doa
except ImportError:
    from dataclasses import dataclass, field

    @dataclass
    class Doa:
        slug: str
        name_en: str
        name_my: str
        content: str
        meaning_en: str
        meaning_my: str
        reference_en: str
        reference_my: str
        description_en: str
        description_my: str
        context_en: str
        context_my: str
        category_names: list[str] = field(default_factory=list)


try:
    import pytest_homeassistant_custom_component  # noqa: F401
    HAVE_HA_TEST = True
except ImportError:
    HAVE_HA_TEST = False

if HAVE_HA_TEST:
    @pytest.fixture(autouse=True)
    def auto_enable_custom_integrations(enable_custom_integrations):
        yield

    @pytest.fixture(autouse=True)
    def skip_card_registration(hass):
        """The card needs real frontend/http; tests stub out the registration."""
        hass.config.components.update({"frontend", "http"})
        with (
            patch("custom_components.getdoa.card_registration.async_register_card", AsyncMock()),
            patch("custom_components.getdoa.card_registration.async_unregister_card", AsyncMock()),
        ):
            yield


@pytest.fixture
def mock_doa():
    return Doa(
        slug="doa-sebelum-makan",
        name_en="Supplication before eating",
        name_my="Doa sebelum makan",
        content="بِسْمِ اللَّهِ",
        meaning_en="In the name of Allah",
        meaning_my="Dengan nama Allah",
        reference_en="Abu Dawud",
        reference_my="Abu Daud",
        description_en="Said before having meals",
        description_my="Dibaca sebelum makan",
        context_en="Daily life",
        context_my="Kehidupan harian",
        category_names=["Daily Life", "Food"],
    )
