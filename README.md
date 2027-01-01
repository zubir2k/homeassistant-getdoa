![GetDoa](custom_components/getdoa/brand/logo.png)

[![GitHub Repo stars](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/stars.svg)](https://github.com/zubir2k/homeassistant-getdoa/stargazers)
[![hacs_badge](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/hacs-default.svg)](https://github.com/hacs/default)
[![hacs_badge](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/hacs-integration.svg)](https://github.com/hacs/integration)
[![Download Count](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/installs.svg)](https://analytics.home-assistant.io/)
[![Buy](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/belanja-coffee.svg)](https://zubirco.de/buymecoffee)
[![GitHub Release](https://raw.githubusercontent.com/zubir2k/homeassistant-getdoa/badges/release.svg)](https://github.com/zubir2k/homeassistant-getdoa/releases/)

> [!Note]
> Requires Home Assistant 2024.11 or newer. On Home Assistant 2026.11+ it installs from **Settings > Marketplace**.

## Features

- **Bilingual Daily Supplications (Doa):** Fetches authentic Islamic supplications from [GetDoa](https://getdoa.com?ref=GSUC97) with Arabic text, English & Bahasa Melayu meanings, references, and categories.
- **Sensor & Refresh Button:** Provides `sensor.getdoa` (with full bilingual attributes) and `button.getdoa_refresh` plus `getdoa.refresh` service for on-demand or automation-driven rotation (e.g., at every 5 prayer times).
- **Bundled Lovelace Cards:**
  - **`custom:getdoa-card`:** Emerald-teal header with official **Get Doa** icon, centered Arabic text (`Amiri` font), in-card **`EN | MS`** switcher, refresh button, Light/Dark theme support, and visual `ha-form` editor.
  - **`custom:getdoa-picture-card`:** Atmospheric picture card displaying Title, centered Arabic, and Translation (`EN` / `MS`) over a custom background (HA Image Gallery or HTTPS/`/local/` URL) with live Doa search, category filtering, overlay darkness control, **Show title** toggle, and **Bilingual Switch (`EN | MS`) / English only / Bahasa Melayu only** modes.

## Installation

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=zubir2k&repository=homeassistant-getdoa&category=integration)

1. Click the button above (or open HACS / **Settings > Marketplace**, add `https://github.com/zubir2k/homeassistant-getdoa` as a custom repository of type **Integration**, and download **GetDoa**).
2. Restart Home Assistant.

### Manual Installation

Copy `custom_components/getdoa` into your Home Assistant `config/custom_components/` directory and restart Home Assistant.

## Setup

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=getdoa)

1. Go to **Settings > Devices & services > Add integration** and search for **GetDoa**.
2. Choose your **Default language** (`English` or `Bahasa Melayu`).

## Dashboard Cards

### GetDoa Card

![GetDoa Card](docs/getdoa-card.png)

Add the **GetDoa Card** from the dashboard card picker, or use YAML:

```yaml
type: custom:getdoa-card
entity: sensor.getdoa
default_language: auto
show_attribution: true
```

### GetDoa Picture Card

![GetDoa Picture Card](docs/getdoa-picture-card.png)

Add the **GetDoa Picture Card** from the dashboard card picker (supports **Search**, **Category**, **HA Image Gallery**, **HTTPS / `/local/` URL**, **Show title**, and **Bilingual Switch (`EN | MS`) / English only / Bahasa Melayu only**):

```yaml
type: custom:getdoa-picture-card
entity: sensor.getdoa
source_mode: entity
bg_source: preset
aspect_ratio: "16 / 10"
overlay_opacity: 60
show_title: true
language_mode: switcher
```

## Example Automation

Rotate to a new Doa at every prayer time (optionally filtered by `category`, `slug`, or `search`):

```yaml
alias: Refresh GetDoa on Prayer Time
triggers:
  - trigger: state
    entity_id:
      - sensor.fajr_prayer
      - sensor.dhuhr_prayer
      - sensor.asr_prayer
      - sensor.maghrib_prayer
      - sensor.isha_prayer
actions:
  - action: getdoa.refresh
    data:
      category: "Amalan Harian"
```

## 🗑️ Removal

1. Go to **Settings > Devices & services**, open **GetDoa**, and select **Delete**.
2. Remove **GetDoa** from HACS / Marketplace.
3. Restart Home Assistant.

## 🎖️ Credits & Attribution

- Doa Supplications by [GetDoa](https://getdoa.com?ref=GSUC97).
- Arabic typography uses the [Amiri](https://www.amirifont.org/) font (SIL Open Font License 1.1).

## 📢 Join us

<a href="https://home-assistant.my/projects.html">
  <picture>
    <source media="(prefers-color-scheme: dark)"
      srcset="https://home-assistant.my/badge/ha-malaysia-dark.png">
    <source media="(prefers-color-scheme: light)"
      srcset="https://home-assistant.my/badge/ha-malaysia.png">
    <img alt="Home Assistant Malaysia"
      src="https://home-assistant.my/badge/ha-malaysia.png" width="220">
  </picture>
</a>

## 📄 License

This project is licensed under the [MIT License](LICENSE).
