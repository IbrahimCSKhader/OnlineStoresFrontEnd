const bilsanImages = ["armonia-dinnerware.jpg", "decorative-vases.jpg", "food-appeal-cookware.jpg", "bedding-sets.jpg", "light-carpet.jpg"]
  .map(name => `/store-branding/bilsan/products/${name}`);

export function storeGalleryImages(store) {
  const configured = store?.appearance?.sections?.carouselImages;
  if (store?.slug?.toLowerCase() === "bilsan-design" && store?.appearance?.sections?.carouselConfigured !== true) return bilsanImages;
  if (Array.isArray(configured)) return configured;
  return store?.slug?.toLowerCase() === "bilsan-design" ? bilsanImages : [];
}
