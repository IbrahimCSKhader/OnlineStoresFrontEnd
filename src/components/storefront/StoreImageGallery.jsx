import { useState } from "react";
import { IconButton } from "@mui/material";
import PauseRounded from "@mui/icons-material/PauseRounded";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import { resolveAssetUrl } from "../../utils/assetUrl.js";
import "./StoreImageGallery.css";

const bilsanImages = ["armonia-dinnerware.jpg", "decorative-vases.jpg", "food-appeal-cookware.jpg", "bedding-sets.jpg", "light-carpet.jpg"]
  .map(name => `/store-branding/bilsan/products/${name}`);

export function storeGalleryImages(store) {
  const configured = store?.appearance?.sections?.carouselImages;
  if (store?.slug?.toLowerCase() === "bilsan-design" && store?.appearance?.sections?.carouselConfigured !== true) return bilsanImages;
  if (Array.isArray(configured)) return configured;
  return store?.slug?.toLowerCase() === "bilsan-design" ? bilsanImages : [];
}

export default function StoreImageGallery({ store, language = "A" }) {
  const [paused, setPaused] = useState(false);
  const images = storeGalleryImages(store);
  if (!images.length) return null;
  const title = { A: "من عالم المتجر", E: "From our store", I: "מהחנות שלנו" }[language];
  const motion = paused ? { A: "تشغيل الحركة", E: "Play animation", I: "הפעלת תנועה" }[language]
    : { A: "إيقاف الحركة", E: "Pause animation", I: "השהיית תנועה" }[language];
  return <section className="store-image-gallery" aria-label={title}>
    <div className="store-image-gallery__header"><h2>{title}</h2><IconButton aria-label={motion} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <PlayArrowRounded /> : <PauseRounded />}</IconButton></div>
    <div className={`store-image-gallery__viewport${paused ? " is-paused" : ""}`}>
      <div className="store-image-gallery__track">
        {[0, 1].map(copy => <div className="store-image-gallery__group" key={copy} aria-hidden={copy === 1}>
          {images.map((url, index) => <img key={`${copy}-${index}`} src={url.startsWith("/store-branding/") ? url : resolveAssetUrl(url)} alt="" loading="lazy" decoding="async" />)}
        </div>)}
      </div>
    </div>
  </section>;
}
