import { isAlaaStore } from "./alaaTheme.js";

// Bibliographic information supplied by Watan Books; store pricing stays in the API.
export const ALAA_BOOKS = [
  {
    "id": "d57b2e20-903a-47c3-9aab-1c4e99dbb86e",
    "title": "أحببتك في حياة لم نعشها",
    "genre": "رواية عاطفية",
    "year": "2025",
    "pages": "400",
    "shortDescription": "رواية عاطفية عربية بقلم آلاء روب، من إصدارات دار أروقة الفكر.",
    "description": "عمل روائي عربي لآلاء روب، صدر عن دار أروقة الفكر للنشر والتوزيع. ينتمي إلى الأدب العاطفي، ويقدّم خيارًا لقرّاء الروايات الرومانسية العربية.",
    "source": "https://watanbooks.com/product/كتاب-أحببتك-في-حياة-لم-نعشها-تأليف-الا/",
    "author": "آلاء روب",
    "publisher": "دار أروقة الفكر للنشر والتوزيع",
    "language": "العربية"
  },
  {
    "id": "5bd2356a-7651-47c7-93bb-098f0c1c488c",
    "title": "حين خذلتني يدك",
    "genre": "خواطر ونصوص أدبية",
    "year": "2026",
    "pages": "158",
    "isbn": "9789923506691",
    "shortDescription": "خواطر عن الفقد والخذلان، ومحاولة استعادة التوازن بعد نهاية العلاقة.",
    "description": "مجموعة من الخواطر الوجدانية لآلاء روب، تتناول أثر الخذلان والفراق وما يتركه غياب من نحب. تأتي في نصوص قصيرة يمكن قراءتها كلٌّ على حدة، وتناسب محبّي الكتابة العاطفية المكثفة.",
    "source": "https://watanbooks.com/product/كتاب-حين-خذلتني-يدك-تأليف-آلاء-روب-دار/",
    "author": "آلاء روب",
    "publisher": "دار أروقة الفكر للنشر والتوزيع",
    "language": "العربية"
  },
  {
    "id": "7655ded5-6ffc-4eae-bb26-8ba8fd1a404d",
    "title": "لو تركت شيئًا خلفي فليكن هذا",
    "genre": "خواطر ورسائل أدبية",
    "year": "2025",
    "shortDescription": "رسائل إلى الحياة ومن مرّوا بها، تجمع بين الفصحى والعامية.",
    "description": "خواطر أدبية تصوغها آلاء روب على هيئة رسائل إلى الحياة وإلى أشخاص تركوا أثرًا فيها. تتنقّل النصوص بين العائلة والحب والذكريات ودروس التجربة، بلغة تجمع الفصحى والعامية، ويمكن العودة إلى كل رسالة بصورة مستقلة.",
    "source": "https://watanbooks.com/product/كتاب-لو-تركت-شيئا-خلفي-فليكن-هذا-تأليف/",
    "author": "آلاء روب",
    "publisher": "دار أروقة الفكر للنشر والتوزيع",
    "language": "العربية"
  }
];

export function getAlaaBookInfo(store, product) {
  return isAlaaStore(store) ? ALAA_BOOKS.find(book => book.id === product?.id) ?? null : null;
}
