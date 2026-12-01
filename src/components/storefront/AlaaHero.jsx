import { Link } from "react-router-dom";
import KeyboardDoubleArrowDownRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowDownRounded";
import { resolveAssetUrl } from "../../utils/assetUrl.js";
import { getProductImage } from "../../utils/products.js";
import { buildStorefrontPath } from "../../utils/customDomain.js";

export default function AlaaHero({ store, products, buildPath }) {
  const path = suffix => buildPath(buildStorefrontPath(store.slug, suffix));
  const books = products.filter(p => getProductImage(p)).slice(0, 4);
  return <section className="alaa-hero" aria-label="أحدث إصدارات الاء روب">
    <div className="alaa-hero__releases">
      <h2><span>NEW!</span> أحدث إصدارات الاء روب</h2>
      <div className="alaa-hero__books">{books.map(book => <Link key={book.id} to={path(`/product/${book.id}`)} aria-label={book.name}>
        <img src={resolveAssetUrl(getProductImage(book))} alt={book.name} decoding="async" />
      </Link>)}</div>
    </div>
    <a className="alaa-hero__down" href="#store-catalog" aria-label="تصفح الإصدارات"><KeyboardDoubleArrowDownRoundedIcon /></a>
  </section>;
}
