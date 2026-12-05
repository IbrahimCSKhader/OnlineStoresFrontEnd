import { Link } from "react-router-dom";
import { buildStorefrontPath } from "../../utils/customDomain.js";

export default function VelouraHero({ store, buildPath }) {
  const productsPath = buildPath(buildStorefrontPath(store.slug, "/products"));
  const whatsapp = String(store.whatsAppNumber || "972525236633").replace(/\D/g, "");
  return <section className="veloura-intro" aria-label="VELOURA Luxe">
    <div className="veloura-intro__note">تفاصيل تُشبهك، وأناقة تُرافقك</div>
    <div className="veloura-intro__cover">
      <img src="/store-branding/veloura/cover.png" alt="VELOURA Luxe — Online Fashion" fetchPriority="high" />
      <span className="veloura-intro__byline" lang="en" dir="ltr">by afaf</span>
    </div>
    <div className="veloura-intro__editorial">
      <div className="veloura-intro__copy">
        <span className="veloura-kicker" lang="en">THE ART OF EVERYDAY ELEGANCE</span>
        <h1>أناقتكِ،<br /><em>بطريقتكِ.</em></h1>
        <p>أزياء تختارينها بحب، وتفاصيل تترك أثراً. اكتشفي عالم ڤيلورا لوكس، حيث تلتقي الجودة بذوقكِ الخاص.</p>
        <div className="veloura-intro__actions">
          <Link to={productsPath}>اكتشفي التشكيلة</Link>
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">تواصلي معنا</a>
        </div>
      </div>
      <aside className="veloura-intro__signature">
        <span lang="en">VELOURA</span><i lang="en">Luxe</i>
        <div className="veloura-intro__rule" />
        <p>لأن التفاصيل الصغيرة<br />تصنع إطلالة مختلفة.</p>
        <span className="veloura-kicker" lang="en">CURATED WITH LOVE</span>
      </aside>
    </div>
    <div className="veloura-values" aria-label="تجربة ڤيلورا">
      <div><b>جودة تختارينها بثقة</b><span>اهتمام بالخامة والتفاصيل</span></div>
      <div><b>ذوقكِ أولاً</b><span>قطع تكمل أسلوبكِ الخاص</span></div>
      <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"><b>نساعدكِ في الاختيار</b><span>تواصلي معنا عبر واتساب</span></a>
    </div>
  </section>;
}
