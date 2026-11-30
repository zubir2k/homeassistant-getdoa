/*
 * GetDoa Lovelace card for Home Assistant.
 * Shipped and auto-loaded by the getdoa integration.
 * Content © GetDoa (getdoa.com). Amiri font: SIL Open Font License 1.1.
 */
const CARD_VERSION = "0.2.3";
const BASE = new URL(".", import.meta.url).href;

if (!document.getElementById("getdoa-font")) {
  const st = document.createElement("style");
  st.id = "getdoa-font";
  st.textContent = `@font-face{font-family:"GD Amiri";src:url("${BASE}fonts/Amiri-Regular.woff2") format("woff2");font-display:swap;}`;
  document.head.appendChild(st);
}

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function safeHttpUrl(raw, fallback = "") {
  if (!raw) return fallback;
  try {
    const parsed = new URL(String(raw), window.location.origin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch (_err) {
    // Reject malformed URLs
  }
  return fallback;
}

class GetDoaCard extends HTMLElement {
  static getStubConfig() {
    return { entity: "sensor.getdoa" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { filter: { integration: "getdoa", domain: "sensor" } } } },
        {
          name: "default_language",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "Use integration default" },
                { value: "en", label: "English" },
                { value: "ms", label: "Bahasa Melayu" },
              ],
            },
          },
        },
        { name: "show_attribution", selector: { boolean: {} } },
      ],
      computeLabel: (s) =>
        ({
          entity: "Entity",
          default_language: "Default card language",
          show_attribution: "Show getdoa.com footer",
        })[s.name],
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = {
      entity: "sensor.getdoa",
      default_language: "auto",
      show_attribution: true,
      ...config,
    };
    this._tab = "meaning";
    this._lang = this._config.default_language === "auto" ? null : this._config.default_language;
    this._render();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    const st = hass.states[this._config?.entity];
    const prev = old?.states[this._config?.entity];
    if (!old || st !== prev || old.themes?.darkMode !== hass.themes?.darkMode) {
      this._render();
    }
  }

  getCardSize() {
    return 5;
  }

  _setLang(lang) {
    this._lang = lang;
    this._render();
  }

  _setTab(tab) {
    this._tab = tab;
    this._render();
  }

  _refresh() {
    if (this._hass) {
      this._hass.callService("getdoa", "refresh", {});
    }
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
    }
    const st = this._hass?.states[this._config?.entity];
    const attrs = st?.attributes || {};
    const lang = this._lang || attrs.language || "en";
    const isMs = lang === "ms";
    const isDark = Boolean(this._hass?.themes?.darkMode);

    const title = (isMs ? attrs.name_my : attrs.name_en) || st?.state || "GetDoa";
    const meaning = (isMs ? attrs.meaning_my : attrs.meaning_en) || "";
    const reference = (isMs ? attrs.reference_my : attrs.reference_en) || "";
    const arabic = attrs.content || "";
    const categories = Array.isArray(attrs.category_names) ? attrs.category_names : [];
    const primaryCat = categories[0] || "";
    const slug = attrs.slug || "";
    const url = safeHttpUrl(attrs.url, "https://getdoa.com");

    this.toggleAttribute("dark", isDark);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --gd-bg: #ffffff;
          --gd-ar-bg: #f6faf8;
          --gd-border: #e2ede9;
          --gd-text: #1a2421;
          --gd-muted: #647a72;
          --gd-accent: #1e8a74;
        }
        :host([dark]) {
          --gd-bg: #1c1f1e;
          --gd-ar-bg: #141817;
          --gd-border: #2d3532;
          --gd-text: #e6ecea;
          --gd-muted: #8ea39b;
          --gd-accent: #5eead4;
        }
        ha-card {
          overflow: hidden;
          background: var(--gd-bg);
          color: var(--gd-text);
          border: 1px solid var(--gd-border);
          border-radius: 16px;
        }
        .header {
          position: relative;
          padding: 14px 16px;
          background: linear-gradient(135deg, #0e2e24 0%, #173d30 100%);
          color: #ffffff;
          overflow: hidden;
        }
        .star {
          position: absolute;
          right: -14px;
          top: -14px;
          width: 108px;
          height: 108px;
          opacity: 0.12;
          pointer-events: none;
        }
        .header-row {
          position: relative;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(209, 250, 229, 0.85);
        }
        .brand-icon {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }
        .cat-pill {
          background: rgba(255, 255, 255, 0.12);
          color: #ecfdf5;
          padding: 2px 7px;
          border-radius: 6px;
          text-transform: none;
          letter-spacing: 0;
          font-weight: 500;
        }
        .title {
          margin: 4px 0 0;
          font-size: 15px;
          font-weight: 600;
          line-height: 1.35;
        }
        .controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .lang-toggle {
          display: inline-flex;
          background: rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 2px;
        }
        .lang-btn {
          border: none;
          background: transparent;
          color: rgba(236, 253, 245, 0.78);
          font-size: 11px;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
          cursor: pointer;
        }
        .lang-btn.active {
          background: #1e8a74;
          color: #ffffff;
        }
        .refresh-btn {
          border: none;
          background: rgba(255, 255, 255, 0.12);
          color: #ecfdf5;
          border-radius: 8px;
          padding: 5px 8px;
          font-size: 12px;
          cursor: pointer;
          line-height: 1;
        }
        .refresh-btn:hover {
          background: rgba(255, 255, 255, 0.22);
        }
        .arabic-box {
          padding: 16px 18px;
          background: var(--gd-ar-bg);
          border-bottom: 1px solid var(--gd-border);
          text-align: center;
        }
        .arabic {
          font-family: "GD Amiri", "Amiri", "Traditional Arabic", Georgia, serif;
          direction: rtl;
          unicode-bidi: isolate;
          font-size: 22px;
          line-height: 2;
          margin: 0;
        }
        .tabs {
          display: flex;
          gap: 18px;
          padding: 0 16px;
          border-bottom: 1px solid var(--gd-border);
        }
        .tab-btn {
          border: none;
          background: transparent;
          color: var(--gd-muted);
          font-size: 12px;
          font-weight: 600;
          padding: 9px 0;
          border-bottom: 2px solid transparent;
          cursor: pointer;
        }
        .tab-btn.active {
          color: var(--gd-accent);
          border-bottom-color: var(--gd-accent);
        }
        .body {
          padding: 14px 16px;
          font-size: 14px;
          line-height: 1.6;
        }
        .meaning {
          margin: 0 0 8px;
        }
        .ref {
          margin: 0;
          font-size: 12px;
          font-weight: 600;
          color: var(--gd-accent);
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
          padding: 4px 0;
        }
        .detail-lbl {
          color: var(--gd-muted);
        }
        .detail-val {
          font-weight: 500;
          text-align: right;
        }
        .footer {
          padding: 8px 16px;
          border-top: 1px solid var(--gd-border);
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--gd-muted);
        }
        .footer a {
          color: inherit;
          text-decoration: none;
        }
      </style>
      <ha-card>
        <div class="header">
          <svg class="star" viewBox="0 0 100 100" fill="none" stroke="#8de0c8" stroke-width="1.5">
            <polygon points="50,5 63,37 95,50 63,63 50,95 37,63 5,50 37,37" />
            <polygon points="50,5 63,37 95,50 63,63 50,95 37,63 5,50 37,37" transform="rotate(45 50 50)" />
          </svg>
          <div class="header-row">
            <div>
              <div class="meta">
                <svg class="brand-icon" viewBox="0 0 57 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M6.04933 59.4186H50.3975C53.7376 59.4186 56.4453 56.7052 56.4453 53.3582V36.2576C56.4453 32.9105 53.7376 30.1971 50.3975 30.1971H47.4447C50.4323 23.7395 48.4219 15.3446 42.8324 10.9501C40.4514 9.07801 37.5984 7.92898 34.9225 6.51164C32.2465 5.0943 29.6174 3.27373 28.2227 0.581543C26.8279 3.27373 24.1988 5.09278 21.5229 6.51164C18.8469 7.93049 15.9954 9.07801 13.6129 10.9501C8.02493 15.3446 6.01303 23.7395 9.00063 30.1971H6.04782C2.70775 30.1971 0 32.9105 0 36.2576V53.3582C0.00151271 56.7052 2.70927 59.4186 6.04933 59.4186Z" fill="#FFF2E7"/>
                  <path d="M14.0543 43.2479C15.3246 41.6992 17.5961 41.4413 19.1813 42.6657C20.6669 43.8131 21.0591 45.8905 20.0941 47.5005L17.3946 52.0043C16.1106 54.1464 13.2235 54.6478 11.2926 53.0639C9.54611 51.6314 9.29162 49.0543 10.7242 47.3078L14.0543 43.2479Z" fill="#FFD0C0"/>
                  <path d="M13.4378 42.2396C14.6208 40.7974 16.7428 40.5729 18.2013 41.7357L19.5063 42.7761C20.6914 43.7208 21.114 45.3325 20.545 46.7372C19.6785 48.8762 16.9867 49.562 15.2023 48.0984L13.9119 47.0399C12.4554 45.8452 12.2431 43.696 13.4378 42.2396Z" fill="#FFA17E"/>
                  <ellipse cx="18.2898" cy="41.0067" rx="6.50734" ry="7.07228" transform="rotate(13.9722 18.2898 41.0067)" fill="#FFD0C0"/>
                  <rect x="17.7318" y="25.2778" width="2.78074" height="13.466" rx="1.39037" transform="rotate(20.3404 17.7318 25.2778)" fill="#FFD0C0"/>
                  <rect x="21.4904" y="24.499" width="2.78074" height="12.8905" rx="1.39037" transform="rotate(20.3404 21.4904 24.499)" fill="#FFD0C0"/>
                  <rect x="23.8326" y="27.1897" width="2.78074" height="10.2827" rx="1.39037" transform="rotate(20.3404 23.8326 27.1897)" fill="#FFD0C0"/>
                  <rect x="25.6676" y="31.5059" width="2.78074" height="10.7609" rx="1.39037" transform="rotate(20.9594 25.6676 31.5059)" fill="#FFD0C0"/>
                  <rect x="9.56715" y="33.1201" width="3.54005" height="10.3676" rx="1.77003" transform="rotate(-14.4892 9.56715 33.1201)" fill="#FFD0C0"/>
                  <path d="M42.4644 43.2479C41.1941 41.6992 38.9226 41.4413 37.3374 42.6657C35.8518 43.8131 35.4596 45.8905 36.4246 47.5005L39.1241 52.0043C40.4081 54.1464 43.2952 54.6478 45.2261 53.0639C46.9726 51.6314 47.2271 49.0543 45.7945 47.3078L42.4644 43.2479Z" fill="#FFD0C0"/>
                  <path d="M43.0809 42.2396C41.8979 40.7974 39.7759 40.5729 38.3174 41.7357L37.0124 42.7761C35.8273 43.7208 35.4047 45.3325 35.9737 46.7372C36.8402 48.8762 39.532 49.562 41.3164 48.0984L42.6068 47.0399C44.0633 45.8452 44.2755 43.696 43.0809 42.2396Z" fill="#FFA17E"/>
                  <ellipse cx="6.50734" cy="7.07228" rx="6.50734" ry="7.07228" transform="matrix(-0.970413 0.24145 0.24145 0.970413 42.836 32.5725)" fill="#FFD0C0"/>
                  <rect width="2.78074" height="13.466" rx="1.39037" transform="matrix(-0.937644 0.347597 0.347597 0.937644 38.7869 25.2778)" fill="#FFD0C0"/>
                  <rect width="2.78074" height="12.8905" rx="1.39037" transform="matrix(-0.937644 0.347597 0.347597 0.937644 35.0283 24.499)" fill="#FFD0C0"/>
                  <rect width="2.78074" height="10.2827" rx="1.39037" transform="matrix(-0.937644 0.347597 0.347597 0.937644 32.6861 27.1897)" fill="#FFD0C0"/>
                  <rect width="2.78074" height="10.7609" rx="1.39037" transform="matrix(-0.933834 0.357706 0.357706 0.933834 30.8511 31.5059)" fill="#FFD0C0"/>
                  <rect width="3.54005" height="10.3676" rx="1.77003" transform="matrix(-0.968195 -0.250198 -0.250198 0.968195 46.9515 33.1201)" fill="#FFD0C0"/>
                </svg>
                <span>Get Doa</span>
                ${primaryCat ? `<span class="cat-pill">${esc(primaryCat)}</span>` : ""}
              </div>
              <h3 class="title">${esc(title)}</h3>
            </div>
            <div class="controls">
              <div class="lang-toggle">
                <button class="lang-btn ${!isMs ? "active" : ""}" id="btn-en">EN</button>
                <button class="lang-btn ${isMs ? "active" : ""}" id="btn-ms">MS</button>
              </div>
              <button class="refresh-btn" id="btn-refresh" title="Refresh Doa">↻</button>
            </div>
          </div>
        </div>
        ${arabic ? `<div class="arabic-box"><p class="arabic">${esc(arabic)}</p></div>` : ""}
        <div class="tabs">
          <button class="tab-btn ${this._tab === "meaning" ? "active" : ""}" id="tab-meaning">${isMs ? "Maksud" : "Meaning"}</button>
          <button class="tab-btn ${this._tab === "details" ? "active" : ""}" id="tab-details">${isMs ? "Butiran" : "Details"}</button>
        </div>
        <div class="body">
          ${
            this._tab === "meaning"
              ? `<p class="meaning">${esc(meaning)}</p>${reference ? `<p class="ref">${esc(reference)}</p>` : ""}`
              : `<div class="detail-row"><span class="detail-lbl">${isMs ? "Rujukan" : "Reference"}</span><span class="detail-val">${esc(reference || "-")}</span></div>
                 <div class="detail-row"><span class="detail-lbl">${isMs ? "Kategori" : "Categories"}</span><span class="detail-val">${esc(categories.join(" · ") || "-")}</span></div>
                 <div class="detail-row"><span class="detail-lbl">Slug</span><span class="detail-val">${esc(slug || "-")}</span></div>`
          }
        </div>
        ${
          this._config?.show_attribution
            ? `<div class="footer"><a href="${esc(url)}" target="_blank" rel="noopener">getdoa.com</a><span>v${CARD_VERSION}</span></div>`
            : ""
        }
      </ha-card>
    `;

    this.shadowRoot.getElementById("btn-en")?.addEventListener("click", () => this._setLang("en"));
    this.shadowRoot.getElementById("btn-ms")?.addEventListener("click", () => this._setLang("ms"));
    this.shadowRoot.getElementById("btn-refresh")?.addEventListener("click", () => this._refresh());
    this.shadowRoot.getElementById("tab-meaning")?.addEventListener("click", () => this._setTab("meaning"));
    this.shadowRoot.getElementById("tab-details")?.addEventListener("click", () => this._setTab("details"));
  }
}

if (!customElements.get("getdoa-card")) {
  customElements.define("getdoa-card", GetDoaCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "getdoa-card")) {
  window.customCards.push({
    type: "getdoa-card",
    name: "GetDoa Card",
    description: "Display bilingual daily supplications (Doa) from GetDoa with centered Arabic text.",
    preview: true,
  });
}

const PRESET_EMERALD_BG = "radial-gradient(circle at 25% 20%, #1d4d3e 0%, #0b241c 55%, #061510 100%)";
const ALLOWED_RATIOS = {
  "16 / 10": "16 / 10",
  "4 / 3": "4 / 3",
  "16 / 9": "16 / 9",
  "1 / 1": "1 / 1",
};

class GetDoaPictureCard extends HTMLElement {
  static getStubConfig() {
    return {
      entity: "sensor.getdoa",
      source_mode: "entity",
      bg_source: "preset",
      aspect_ratio: "16 / 10",
      overlay_opacity: 60,
      show_title: true,
      language_mode: "switcher",
    };
  }

  static getConfigElement() {
    return document.createElement("getdoa-picture-card-editor");
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = {
      entity: "sensor.getdoa",
      source_mode: "entity",
      doa_slug: "",
      category: "",
      bg_source: "preset",
      bg_media: null,
      bg_url: "",
      aspect_ratio: "16 / 10",
      overlay_opacity: 60,
      show_title: true,
      language_mode: "switcher",
      ...config,
    };
    this._lang = "en";
    this._categoryDoa = null;
    this._lastCategoryKey = null;
    this._render();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    const st = hass.states[this._config?.entity];
    const prev = old?.states[this._config?.entity];

    if (this._config?.source_mode !== "entity" && !this._catalog && !this._loadingCatalog) {
      this._loadCatalog();
    }
    if (this._config?.bg_source === "media" && this._config?.bg_media) {
      this._resolveMedia();
    }
    if (!old || st !== prev) {
      if (this._config?.source_mode === "category" && st !== prev) {
        this._categoryDoa = null;
      }
      this._render();
    }
  }

  getCardSize() {
    return 4;
  }

  async _loadCatalog() {
    if (!this._hass) return;
    this._loadingCatalog = true;
    try {
      const res = await this._hass.callWS({ type: "getdoa/list" });
      this._catalog = res?.items || [];
      this._render();
    } catch (_err) {
      this._catalog = [];
    } finally {
      this._loadingCatalog = false;
    }
  }

  async _resolveMedia() {
    const raw = this._config?.bg_media;
    const contentId = typeof raw === "string" ? raw : raw?.media_content_id;
    if (!contentId || !this._hass) return;
    if (this._resolvedMediaId === contentId) return;
    this._resolvedMediaId = contentId;
    if (!contentId.startsWith("media-source://")) {
      this._resolvedMediaUrl = contentId;
      this._applyBackground();
      return;
    }
    try {
      const res = await this._hass.callWS({
        type: "media_source/resolve_media",
        media_content_id: contentId,
      });
      this._resolvedMediaUrl = res?.url || "";
      this._applyBackground();
    } catch (_err) {
      this._resolvedMediaUrl = "";
    }
  }

  _pickDoa() {
    const mode = this._config?.source_mode || "entity";
    if (mode === "specific" && this._catalog?.length) {
      return this._catalog.find((d) => d.slug === this._config.doa_slug) || this._catalog[0];
    }
    if (mode === "category" && this._catalog?.length) {
      const cat = (this._config.category || "").toLowerCase();
      const matches = cat
        ? this._catalog.filter((d) => (d.category_names || []).some((c) => c.toLowerCase() === cat))
        : this._catalog;
      const pool = matches.length ? matches : this._catalog;
      if (!this._categoryDoa || this._lastCategoryKey !== cat) {
        this._lastCategoryKey = cat;
        this._categoryDoa = pool[Math.floor(Math.random() * pool.length)];
      }
      return this._categoryDoa;
    }
    const st = this._hass?.states[this._config?.entity];
    const attrs = st?.attributes || {};
    return {
      name_en: attrs.name_en || st?.state || "Get Doa",
      name_my: attrs.name_my || st?.state || "Get Doa",
      content: attrs.content || "",
      meaning_en: attrs.meaning_en || "",
      meaning_my: attrs.meaning_my || "",
    };
  }

  _applyBackground() {
    const card = this.shadowRoot?.getElementById("pic-card");
    if (!card) return;
    const ratio = ALLOWED_RATIOS[this._config?.aspect_ratio] || "16 / 10";
    card.style.setProperty("--gd-aspect", ratio);
    const src = this._config?.bg_source || "preset";
    const candidate =
      src === "https"
        ? safeHttpUrl(this._config?.bg_url)
        : src === "media"
          ? safeHttpUrl(this._resolvedMediaUrl)
          : "";
    if (candidate) {
      card.style.backgroundImage = `url("${candidate.replace(/"/g, '\\"')}")`;
    } else {
      card.style.backgroundImage = PRESET_EMERALD_BG;
    }
  }

  _fitText() {
    const card = this.shadowRoot?.getElementById("pic-card");
    const ar = this.shadowRoot?.getElementById("pic-ar");
    const tr = this.shadowRoot?.getElementById("pic-tr");
    const title = this.shadowRoot?.getElementById("pic-title");
    if (!card || !ar || !tr || !card.clientHeight) return;

    let arSize = 28;
    let trSize = 14;
    let titleSize = 14;
    ar.style.fontSize = `${arSize}px`;
    tr.style.fontSize = `${trSize}px`;
    if (title) title.style.fontSize = `${titleSize}px`;

    let guard = 24;
    while (card.scrollHeight > card.clientHeight + 1 && arSize > 13 && guard-- > 0) {
      arSize -= 1.5;
      trSize = Math.max(10.5, trSize - 0.5);
      titleSize = Math.max(11, titleSize - 0.3);
      ar.style.fontSize = `${arSize}px`;
      tr.style.fontSize = `${trSize}px`;
      if (title) title.style.fontSize = `${titleSize}px`;
    }
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
    }
    const d = this._pickDoa();
    const langMode = this._config?.language_mode || "switcher";
    const activeLang = langMode === "switcher" ? this._lang : langMode;
    const isMs = activeLang === "ms";
    const showTitle = this._config?.show_title !== false;
    const showSwitcher = langMode === "switcher";
    const op = Math.min(85, Math.max(20, Number(this._config?.overlay_opacity ?? 60)));

    const title = (isMs ? d.name_my : d.name_en) || "Get Doa";
    const arabic = d.content || "";
    const meaning = (isMs ? d.meaning_my : d.meaning_en) || "";

    this.style.setProperty("--gd-scrim-top", `rgba(0, 0, 0, ${(op * 0.65) / 100})`);
    this.style.setProperty("--gd-scrim-bot", `rgba(0, 0, 0, ${op / 100})`);

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card {
          position: relative;
          overflow: hidden;
          border-radius: 16px;
          aspect-ratio: var(--gd-aspect, 16 / 10);
          width: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 18px 20px;
          color: #ffffff;
          background-size: cover;
          background-position: center;
          box-sizing: border-box;
        }
        .scrim {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(to bottom, var(--gd-scrim-top, rgba(0, 0, 0, 0.39)), var(--gd-scrim-bot, rgba(0, 0, 0, 0.6)));
        }
        .top-row {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .title {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: rgba(255, 255, 255, 0.95);
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.8);
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .lang-toggle {
          display: inline-flex;
          margin-left: auto;
          background: rgba(0, 0, 0, 0.35);
          backdrop-filter: blur(4px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 8px;
          padding: 2px;
          flex-shrink: 0;
        }
        .lang-btn {
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.72);
          font-size: 11px;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
          cursor: pointer;
        }
        .lang-btn.active {
          background: #1e8a74;
          color: #ffffff;
        }
        .center-stack {
          position: relative;
          z-index: 1;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 12px;
          padding: 8px 6px;
        }
        .arabic-wrap {
          text-align: center;
          width: 100%;
        }
        .arabic {
          margin: 0;
          font-family: "GD Amiri", "Amiri", "Traditional Arabic", Georgia, serif;
          direction: rtl;
          unicode-bidi: isolate;
          font-size: 25px;
          line-height: 1.95;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.78);
        }
        .translation {
          position: relative;
          z-index: 1;
          margin: 0 auto;
          max-width: 480px;
          text-align: center;
          font-size: 13.5px;
          line-height: 1.55;
          color: rgba(255, 255, 255, 0.92);
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.82);
        }
        .hidden {
          display: none !important;
        }
      </style>
      <ha-card id="pic-card">
        <div class="scrim"></div>
        <div class="top-row ${showTitle || showSwitcher ? "" : "hidden"}">
          <h3 class="title ${showTitle ? "" : "hidden"}" id="pic-title">${esc(title)}</h3>
          <div class="lang-toggle ${showSwitcher ? "" : "hidden"}">
            <button class="lang-btn ${!isMs ? "active" : ""}" id="pic-en">EN</button>
            <button class="lang-btn ${isMs ? "active" : ""}" id="pic-ms">MS</button>
          </div>
        </div>
        <div class="center-stack">
          <div class="arabic-wrap">
            <p class="arabic" id="pic-ar">${esc(arabic)}</p>
          </div>
          <p class="translation" id="pic-tr">${esc(meaning)}</p>
        </div>
      </ha-card>
    `;

    this._applyBackground();
    requestAnimationFrame(() => this._fitText());
    if (!this._resizeObserver) {
      this._resizeObserver = new ResizeObserver(() => this._fitText());
      this._resizeObserver.observe(this);
    }
    this.shadowRoot.getElementById("pic-en")?.addEventListener("click", () => {
      this._lang = "en";
      this._render();
    });
    this.shadowRoot.getElementById("pic-ms")?.addEventListener("click", () => {
      this._lang = "ms";
      this._render();
    });
  }
}

class GetDoaPictureCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...GetDoaPictureCard.getStubConfig(), ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._catalog && !this._loading) {
      this._loadCatalog();
    }
    const mediaSel = this.shadowRoot?.getElementById("media-sel");
    if (mediaSel) mediaSel.hass = hass;
  }

  async _loadCatalog() {
    if (!this._hass) return;
    this._loading = true;
    try {
      const res = await this._hass.callWS({ type: "getdoa/list" });
      this._catalog = res?.items || [];
      this._categories = res?.categories || [];
      this._render();
    } catch (_err) {
      this._catalog = [];
      this._categories = [];
    } finally {
      this._loading = false;
    }
  }

  _update(patch) {
    this._config = { ...this._config, ...patch };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      })
    );
    this._render();
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
    }
    const cfg = this._config || GetDoaPictureCard.getStubConfig();
    const mode = cfg.source_mode || "entity";
    const bgSrc = cfg.bg_source || "preset";
    const search = (this._search || "").toLowerCase();
    const cat = cfg.category || "";

    const items = (this._catalog || []).filter((d) => {
      const catOk = !cat || (d.category_names || []).includes(cat);
      const qOk =
        !search ||
        (d.name_en || "").toLowerCase().includes(search) ||
        (d.name_my || "").toLowerCase().includes(search) ||
        (d.meaning_en || "").toLowerCase().includes(search) ||
        (d.meaning_my || "").toLowerCase().includes(search);
      return catOk && qOk;
    });

    this.shadowRoot.innerHTML = `
      <style>
        .wrap { display: flex; flex-direction: column; gap: 12px; font-size: 13px; color: var(--primary-text-color); }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        label { display: block; font-size: 12px; color: var(--secondary-text-color); margin-bottom: 4px; }
        select, input[type="text"], input[type="url"] {
          width: 100%; box-sizing: border-box; padding: 7px 9px; border-radius: 8px;
          border: 1px solid var(--divider-color); background: var(--card-background-color); color: var(--primary-text-color);
        }
        .list { max-height: 170px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; border: 1px solid var(--divider-color); border-radius: 8px; padding: 6px; }
        .item {
          text-align: left; padding: 6px 8px; border-radius: 6px; border: 1px solid transparent;
          background: transparent; color: var(--primary-text-color); cursor: pointer; display: flex; justify-content: space-between; gap: 8px;
        }
        .item:hover { background: rgba(127, 127, 127, 0.1); }
        .item.active { border-color: #1e8a74; background: rgba(30, 138, 116, 0.15); font-weight: 600; }
        .chk { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      </style>
      <div class="wrap">
        <div class="row">
          <div>
            <label>Doa Source</label>
            <select id="ed-mode">
              <option value="entity" ${mode === "entity" ? "selected" : ""}>Follow sensor.getdoa</option>
              <option value="specific" ${mode === "specific" ? "selected" : ""}>Specific Doa (Search)</option>
              <option value="category" ${mode === "category" ? "selected" : ""}>Random by Category</option>
            </select>
          </div>
          <div style="display:${mode === "entity" ? "none" : "block"}">
            <label>Category</label>
            <select id="ed-cat">
              <option value="">All Categories (${(this._catalog || []).length})</option>
              ${(this._categories || []).map((c) => `<option value="${esc(c)}" ${c === cat ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div style="display:${mode === "specific" ? "flex" : "none"}; flex-direction:column; gap:6px;">
          <input id="ed-search" type="text" value="${esc(this._search || "")}" placeholder="Search prayers by title or meaning..." />
          <div class="list" id="ed-list">
            ${
              items.slice(0, 40).map((d) => `
                <button type="button" class="item ${d.slug === cfg.doa_slug ? "active" : ""}" data-slug="${esc(d.slug)}">
                  <span>${esc(d.name_en || d.name_my)}</span>
                </button>
              `).join("") || `<span style="padding:6px;color:var(--secondary-text-color)">${this._loading ? "Loading catalog..." : "No matching Doa"}</span>`
            }
          </div>
        </div>

        <div class="row">
          <div>
            <label>Background Source</label>
            <select id="ed-bg">
              <option value="preset" ${bgSrc === "preset" ? "selected" : ""}>Preset: Emerald Night</option>
              <option value="media" ${bgSrc === "media" ? "selected" : ""}>HA Image Gallery</option>
              <option value="https" ${bgSrc === "https" ? "selected" : ""}>HTTPS / Local URL</option>
            </select>
          </div>
          <div>
            <label>Overlay Darkness (${Number(cfg.overlay_opacity ?? 60)}%)</label>
            <input id="ed-op" type="range" min="20" max="85" value="${Number(cfg.overlay_opacity ?? 60)}" style="width:100%;margin-top:6px;" />
          </div>
        </div>

        <div style="display:${bgSrc === "https" ? "block" : "none"}">
          <label>Image URL (https:// or /local/...)</label>
          <input id="ed-url" type="url" value="${esc(cfg.bg_url || "")}" placeholder="https://example.com/background.jpg or /local/bg.jpg" />
        </div>
        <div id="media-wrap" style="display:${bgSrc === "media" ? "block" : "none"}"></div>

        <div class="row">
          <div>
            <label>Aspect Ratio</label>
            <select id="ed-ratio">
              <option value="16 / 10" ${(cfg.aspect_ratio || "16 / 10") === "16 / 10" ? "selected" : ""}>16:10 (Standard)</option>
              <option value="4 / 3" ${cfg.aspect_ratio === "4 / 3" ? "selected" : ""}>4:3 (Classic)</option>
              <option value="16 / 9" ${cfg.aspect_ratio === "16 / 9" ? "selected" : ""}>16:9 (Widescreen)</option>
              <option value="1 / 1" ${cfg.aspect_ratio === "1 / 1" ? "selected" : ""}>1:1 (Square)</option>
            </select>
          </div>
          <div>
            <label>Language</label>
            <select id="ed-lang">
              <option value="switcher" ${cfg.language_mode === "switcher" ? "selected" : ""}>Bilingual Switch (EN | MS)</option>
              <option value="en" ${cfg.language_mode === "en" ? "selected" : ""}>English only</option>
              <option value="ms" ${cfg.language_mode === "ms" ? "selected" : ""}>Bahasa Melayu only</option>
            </select>
          </div>
        </div>

        <label class="chk">
          <input id="ed-title" type="checkbox" ${cfg.show_title !== false ? "checked" : ""} />
          <span>Show title</span>
        </label>
      </div>
    `;

    const mediaWrap = this.shadowRoot.getElementById("media-wrap");
    if (bgSrc === "media" && mediaWrap) {
      const sel = document.createElement("ha-selector");
      sel.id = "media-sel";
      sel.hass = this._hass;
      sel.selector = { media: { accept: ["image/*"] } };
      sel.value = cfg.bg_media;
      sel.label = "Choose image from HA Gallery";
      sel.addEventListener("value-changed", (ev) => {
        this._update({ bg_media: ev.detail.value });
      });
      mediaWrap.appendChild(sel);
    }

    this.shadowRoot.getElementById("ed-mode")?.addEventListener("change", (e) => this._update({ source_mode: e.target.value }));
    this.shadowRoot.getElementById("ed-cat")?.addEventListener("change", (e) => this._update({ category: e.target.value }));
    this.shadowRoot.getElementById("ed-search")?.addEventListener("input", (e) => {
      this._search = e.target.value;
      this._render();
      const inp = this.shadowRoot.getElementById("ed-search");
      inp?.focus();
      inp?.setSelectionRange(this._search.length, this._search.length);
    });
    this.shadowRoot.querySelectorAll("#ed-list .item").forEach((btn) => {
      btn.addEventListener("click", () => this._update({ doa_slug: btn.dataset.slug }));
    });
    this.shadowRoot.getElementById("ed-bg")?.addEventListener("change", (e) => this._update({ bg_source: e.target.value }));
    this.shadowRoot.getElementById("ed-op")?.addEventListener("change", (e) => this._update({ overlay_opacity: Number(e.target.value) }));
    this.shadowRoot.getElementById("ed-url")?.addEventListener("change", (e) => this._update({ bg_url: e.target.value }));
    this.shadowRoot.getElementById("ed-title")?.addEventListener("change", (e) => this._update({ show_title: e.target.checked }));
    this.shadowRoot.getElementById("ed-ratio")?.addEventListener("change", (e) => this._update({ aspect_ratio: e.target.value }));
    this.shadowRoot.getElementById("ed-lang")?.addEventListener("change", (e) => this._update({ language_mode: e.target.value }));
  }
}

if (!customElements.get("getdoa-picture-card")) {
  customElements.define("getdoa-picture-card", GetDoaPictureCard);
}
if (!customElements.get("getdoa-picture-card-editor")) {
  customElements.define("getdoa-picture-card-editor", GetDoaPictureCardEditor);
}
if (!window.customCards.some((c) => c.type === "getdoa-picture-card")) {
  window.customCards.push({
    type: "getdoa-picture-card",
    name: "GetDoa Picture Card",
    description: "Display a Doa over a custom background image with search & category picking.",
    preview: true,
  });
}
