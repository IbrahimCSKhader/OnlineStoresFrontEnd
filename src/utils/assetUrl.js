const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://mawja.premiumasp.net";
const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL || API_BASE_URL;

export function resolveAssetUrl(path) {
  if (!path) return "";

  // Bilsan's bundled storefront images live on the frontend host.
  if (path.startsWith("/wwwroot/store-branding/bilsan/")) {
    return path.replace("/wwwroot/store-branding/bilsan/", "/store-branding/bilsan/");
  }
  if (path.startsWith("/store-branding/bilsan/")) return path;
  if (path.startsWith("/store-branding/noor/")) return path;

  try {
    return new URL(path, ASSET_BASE_URL).toString();
  } catch {
    return path;
  }
}

export function resolveStoreCoverUrl(store) {
  if (!store) return "";

  const coverPath =
    store.coverImageUrl ||
    (store.id ? `/wwwroot/uploads/stores/${store.id}/branding/CoverPage.jpeg` : "");

  return resolveAssetUrl(coverPath);
}

export function resolveStoreLogoUrl(store, { wordmark = false } = {}) {
  if (String(store?.slug || "").toLowerCase() === "jubeh-office-furniture") {
    return `/store-branding/jubeh/${wordmark ? "wordmark" : "logo"}.png`;
  }
  return resolveAssetUrl(store?.logoUrl);
}
