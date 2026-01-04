"use client";

type ProductMinimal = {
  id: number;
  title?: string;
  price?: number;
  imgs?: any;
};

const KEY_IDS = "recentlyViewed";
const KEY_DATA = "recentlyViewedData";

export function getRecentlyViewedIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY_IDS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr.filter((i) => typeof i === "number");
  } catch (e) {
    console.error("getRecentlyViewedIds parse error", e);
  }
  return [];
}

export function getRecentlyViewedDataMap(): Record<number, ProductMinimal> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY_DATA);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return obj || {};
  } catch (e) {
    console.error("getRecentlyViewedDataMap parse error", e);
  }
  return {};
}

export function addRecentlyViewed(id: number, product?: ProductMinimal) {
  if (typeof window === "undefined") return;

  try {
    // update ids list
    const existingRaw = window.localStorage.getItem(KEY_IDS);
    let ids: number[] = existingRaw ? JSON.parse(existingRaw) : [];
    // remove if already present
    ids = ids.filter((i) => i !== id);
    // push to front
    ids.unshift(id);
    // keep only last 10
    ids = ids.slice(0, 10);
    window.localStorage.setItem(KEY_IDS, JSON.stringify(ids));

    // store minimal product data for client-only rendering (non-required)
    if (product) {
      const dataRaw = window.localStorage.getItem(KEY_DATA);
      let data: Record<number, ProductMinimal> = dataRaw ? JSON.parse(dataRaw) : {};
      data[id] = {
        id,
        title: product.title,
        price: product.price,
        imgs: product.imgs,
      };
      window.localStorage.setItem(KEY_DATA, JSON.stringify(data));
    }
  } catch (e) {
    console.error("addRecentlyViewed error", e);
  }
}

export function getRecentlyViewedProducts(): ProductMinimal[] {
  const ids = getRecentlyViewedIds();
  const map = getRecentlyViewedDataMap();
  // map ids to stored product objects when available, else provide id-only entries
  return ids.map((id) => ({ id, ...(map[id] || {}) }));
}

export function clearRecentlyViewed() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY_IDS);
  window.localStorage.removeItem(KEY_DATA);
}

export default {
  addRecentlyViewed,
  getRecentlyViewedIds,
  getRecentlyViewedProducts,
  clearRecentlyViewed,
};
