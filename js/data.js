// js/data.js
// Единый источник данных:
// 1) если есть кэш localStorage — берём его
// 2) иначе берём ./data/catalog.json
// Админка при первом запуске создаёт кэш автоматически.

const STORAGE_CATALOG_KEY = "simplecl_catalog_override_v1";

const CatalogAPI = {
  async loadBase() {
    const res = await fetch("./data/catalog.json", { cache: "no-store" });
    if (!res.ok) throw new Error("catalog.json not found");
    const data = await res.json();
    if (!data || !Array.isArray(data.products)) return { meta: {}, products: [] };
    return data;
  },

  loadOverride() {
    const raw = localStorage.getItem(STORAGE_CATALOG_KEY);
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.products)) return data;
      return null;
    } catch {
      return null;
    }
  },

  async load() {
    const override = this.loadOverride();
    if (override) return override;

    try {
      return await this.loadBase();
    } catch (e) {
      console.error("CatalogAPI.load error:", e);
      return { meta: {}, products: [] };
    }
  },

  saveOverride(data) {
    localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(data, null, 2));
  },

  clearOverride() {
    localStorage.removeItem(STORAGE_CATALOG_KEY);
  },

  async ensureOverrideFromBaseIfMissing() {
    const override = this.loadOverride();
    if (override) return override;

    const base = await this.loadBase();
    this.saveOverride(base);
    return base;
  }
};