import { useEffect, useState } from "react";
import { IconButton } from "@mui/material";
import PauseRounded from "@mui/icons-material/PauseRounded";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import ChevronLeftRounded from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import { resolveAssetUrl } from "../../utils/assetUrl.js";
import { storeGalleryImages } from "./storeGalleryImages.js";
import "./StoreImageGallery.css";

const copy = {
  A: { title: "من عالم المتجر", pause: "إيقاف الحركة", play: "تشغيل الحركة", previous: "الصورة السابقة", next: "الصورة التالية", slide: "عرض الصورة" },
  E: { title: "From our store", pause: "Pause slideshow", play: "Play slideshow", previous: "Previous image", next: "Next image", slide: "Show image" },
  I: { title: "מהחנות שלנו", pause: "עצירת המצגת", play: "הפעלת המצגת", previous: "תמונה קודמת", next: "תמונה הבאה", slide: "הצגת תמונה" },
};

export default function StoreImageGallery({ store, language = "A" }) {
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const images = storeGalleryImages(store);
  const labels = copy[language] || copy.A;
  const activeIndex = images.length ? index % images.length : 0;

  useEffect(() => {
    if (paused || images.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % images.length), 3000);
    return () => window.clearInterval(timer);
  }, [paused, images.length, activeIndex]);

  if (!images.length) return null;
  const url = images[activeIndex];
  const src = url.startsWith("/store-branding/") ? url : resolveAssetUrl(url);
  return <section className="store-image-gallery" aria-label={labels.title}>
    <div className="store-image-gallery__header">
      <h2>{labels.title}</h2>
      {images.length > 1 && <IconButton aria-label={paused ? labels.play : labels.pause} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <PlayArrowRounded /> : <PauseRounded />}</IconButton>}
    </div>
    <div className="store-image-gallery__frame">
      <img key={src} data-testid="gallery-active-image" src={src} alt="" loading="lazy" decoding="async" />
      {images.length > 1 && <>
        <IconButton className="store-image-gallery__arrow store-image-gallery__arrow--previous" aria-label={labels.previous} onClick={() => setIndex((activeIndex - 1 + images.length) % images.length)}><ChevronRightRounded /></IconButton>
        <IconButton className="store-image-gallery__arrow store-image-gallery__arrow--next" aria-label={labels.next} onClick={() => setIndex((activeIndex + 1) % images.length)}><ChevronLeftRounded /></IconButton>
      </>}
    </div>
    {images.length > 1 && <div className="store-image-gallery__dots" role="group" aria-label={labels.title}>
      {images.map((_, dot) => <button key={dot} type="button" className={dot === activeIndex ? "is-active" : ""} aria-label={`${labels.slide} ${dot + 1}`} aria-current={dot === activeIndex ? "true" : undefined} onClick={() => setIndex(dot)} />)}
    </div>}
  </section>;
}
