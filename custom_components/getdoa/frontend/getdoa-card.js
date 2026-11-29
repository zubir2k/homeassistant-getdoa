/*
 * GetDoa Lovelace card for Home Assistant.
 * Shipped and auto-loaded by the getdoa integration.
 * Content © GetDoa (getdoa.com). Amiri font: SIL Open Font License 1.1.
 */
const CARD_VERSION = "0.1.1";
const BASE = new URL(".", import.meta.url).href;

if (!document.getElementById("getdoa-font")) {
  const st = document.createElement("style");
  st.id = "getdoa-font";
  st.textContent = `@font-face{font-family:"GD Amiri";src:url("${BASE}fonts/Amiri-Regular.woff2") format("woff2");font-display:swap;}`;
  document.head.appendChild(st);
}

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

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
    const url = attrs.url || "https://getdoa.com";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --gd-bg: ${isDark ? "#1c1f1e" : "#ffffff"};
          --gd-ar-bg: ${isDark ? "#141817" : "#f6faf8"};
          --gd-border: ${isDark ? "#2d3532" : "#e2ede9"};
          --gd-text: ${isDark ? "#e6ecea" : "#1a2421"};
          --gd-muted: ${isDark ? "#8ea39b" : "#647a72"};
          --gd-accent: ${isDark ? "#5eead4" : "#1e8a74"};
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
        .dot {
          width: 7px;
          height: 7px;
          border-radius: 999px;
          background: #34d399;
          display: inline-block;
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
                <span class="dot"></span>
                <span>GetDoa</span>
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
