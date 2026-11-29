import { getAlaaBookInfo } from "../../theme/alaaBooks.js";
export default function AlaaBookDetails({ store, product }) {
 const book = getAlaaBookInfo(store, product);
 if (!book) return null;
 const facts = [["المؤلفة", book.author], ["دار النشر", book.publisher], ["اللغة", book.language], ["التصنيف", book.genre], ["سنة الإصدار", book.year], ["عدد الصفحات", book.pages], ["ISBN", book.isbn]].filter(([,value]) => value);
 return <section className="alaa-book-details" aria-label="بيانات الكتاب">
   <h3>بين دفّتي الكتاب</h3>
   <dl>{facts.map(([label,value]) => <div key={label}><dt>{label}</dt><dd dir={label === "ISBN" ? "ltr" : undefined}>{value}</dd></div>)}</dl>
   <a href={book.source} target="_blank" rel="noopener noreferrer">بيانات الطبعة بحسب وطن الكتب ↗</a>
 </section>;
}
