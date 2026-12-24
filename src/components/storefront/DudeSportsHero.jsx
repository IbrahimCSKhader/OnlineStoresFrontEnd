import { Link as RouterLink } from "react-router-dom";
import { resolveStoreCoverUrl, resolveStoreLogoUrl } from "../../utils/assetUrl.js";
import "./DudeSportsHero.css";

export default function DudeSportsHero({ store, buildPath }) {
  const logo = resolveStoreLogoUrl(store);
  const cover = resolveStoreCoverUrl(store);

  return <section className="dude-sports-hero" aria-label="DUDE SPORTS">
    <div className="dude-sports-hero__copy">
      <span className="dude-sports-hero__eyebrow"><span /> ORIGINAL SPORTSWEAR</span>
      {logo && <img className="dude-sports-hero__logo" src={logo} alt="DUDE SPORTS" decoding="async" />}
      <h1>البسها<br /><em>بطريقتك.</em></h1>
      <p>هوديز وجاكيتات رياضية بإطلالة قوية لكل يوم. اكتشف القطع واسألنا عن المقاسات المتوفرة.</p>
      <RouterLink className="dude-sports-hero__cta" to={buildPath(`/market/${store.slug}#store-catalog`)} onClick={() => document.getElementById("store-catalog")?.scrollIntoView({ behavior: "smooth" })}>
        تسوّق المجموعة <span aria-hidden="true">←</span>
      </RouterLink>
      <div className="dude-sports-hero__index">DUDE / 26 <span>SPORTS COLLECTION</span></div>
    </div>
    <div className="dude-sports-hero__visual">
      {cover && <img src={cover} alt="هودي رياضي من مجموعة DUDE SPORTS" decoding="async" />}
      <span className="dude-sports-hero__visual-label">MOVE WITH ATTITUDE</span>
    </div>
  </section>;
}
