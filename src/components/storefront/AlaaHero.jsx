import { Link } from "react-router-dom";
import KeyboardDoubleArrowDownRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowDownRounded";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { buildStorefrontPath } from "../../utils/customDomain.js";

const featuredBooks = [
  { id: "7655ded5-6ffc-4eae-bb26-8ba8fd1a404d", image: "if-i-left-something.png", title: "لو تركت شيئًا خلفي فليكن هذا" },
  { id: "5bd2356a-7651-47c7-93bb-098f0c1c488c", image: "when-your-hand-let-me-down.png", title: "حين خذلتني يدك" },
  { id: "d57b2e20-903a-47c3-9aab-1c4e99dbb86e", image: "loved-you-in-a-life.png", title: "أحببتك في حياة لم نعشها" },
  { image: "without-filter.png", title: "بدون فلتر", small: true },
];

export default function AlaaHero({ store, products, buildPath }) {
  const path = suffix => buildPath(buildStorefrontPath(store.slug, suffix));
  const catalogPath = path("/products");
  return <section className="alaa-hero" aria-label="أحدث إصدارات الاء روب">
    <div className="alaa-hero__top">
      <img className="alaa-hero__logo" src="/store-branding/alaa-rob/logo.png" alt="الاء روب" />
      <div className="alaa-hero__tools">
        <Link to={catalogPath} aria-label="بحث عن كتاب"><SearchRoundedIcon /></Link>
        <Link to={path("/cart")} aria-label="سلة التسوق"><ShoppingCartOutlinedIcon /></Link>
      </div>
    </div>
    <div className="alaa-hero__content">
      <p className="alaa-hero__intro">كل الكتب التي تبحث عنها في</p>
      <h1>مكتبة <span>الاء روب</span></h1>
      <p className="alaa-hero__description">كتب من تأليف الاء روب، وتجربة بدون فلتر الجديدة.</p>
    </div>
    <div className="alaa-hero__releases">
      <h2><span>NEW!</span> أحدث إصدارات الاء روب</h2>
      <div className="alaa-hero__books">{featuredBooks.map(book => {
        const product = products.find(item => item.id === book.id || (!book.id && item.name?.includes("بدون فلتر")));
        return <Link key={book.image} to={product ? path(`/product/${product.id}`) : catalogPath} aria-label={book.title} className={book.small ? "alaa-hero__book alaa-hero__book--small" : "alaa-hero__book"}>
          <img src={`/store-branding/alaa-rob/${book.image}`} alt={book.title} decoding="async" />
        </Link>;
      })}</div>
    </div>
    <a className="alaa-hero__down" href="#store-catalog" aria-label="تصفح الإصدارات"><KeyboardDoubleArrowDownRoundedIcon /></a>
  </section>;
}
