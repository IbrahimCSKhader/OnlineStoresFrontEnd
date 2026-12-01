import fs from 'node:fs';
const file='src/pages/public/StoreDetails.jsx';
let s=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
for(const name of ['Accordion','AccordionDetails','AccordionSummary']) s=s.replace(`import ${name} from "@mui/material/${name}";\n`, '');
s=s.replace('import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";\n','');
s=s.replace('import ProductGrid, { ProductGridSkeleton }', 'import { ProductGridSkeleton }');
s=s.replace('import ProductPagination from', 'import CategoryProductSections from "../../components/product/CategoryProductSections.jsx";\nimport { groupProductsByCategory, paginateCategoryGroups } from "../../utils/categoryProductGroups.js";\nimport ProductPagination from');
s=s.slice(0,s.indexOf('function buildCategoryProductGroups('))+s.slice(s.indexOf('function normalizeVisitCount('));
s=s.replace('  const [catalogView, setCatalogView] = useState("grid");\n  const [expandedCategoryIds, setExpandedCategoryIds] = useState([]);', '  const [selectedCategoryId, setSelectedCategoryId] = useState("all");');
s=s.replace(`    params: {
      page: catalogPage,
      pageSize: CATALOG_PAGE_SIZE,
      search: deferredSearchText.trim() || undefined,
    },
`, '');
const invStart=s.indexOf('  const inventoryProductsQuery = useStorefrontCatalogProducts(');
const invEnd=s.indexOf('  const addToCartUi =',invStart);
s=s.slice(0,invStart)+'  const inventoryProductsQuery = catalogProductsQuery;\n'+s.slice(invEnd);
s=s.replace('  const filteredProducts = products;', `  const allProductGroups = useMemo(
    () => groupProductsByCategory(products, categories, t("منتجات أخرى")),
    [products, categories, t],
  );
  const filteredProducts = useMemo(() => products.filter(product => {
    const keyword = deferredSearchText.trim().toLocaleLowerCase();
    return (selectedCategoryId === "all" || String(product.categoryId || "uncategorized") === selectedCategoryId) &&
      (!keyword || [product.name, product.description, product.shortDescription, product.categoryName, product.sku]
        .some(value => String(value || "").toLocaleLowerCase().includes(keyword)));
  }), [products, deferredSearchText, selectedCategoryId]);`);
s=s.replace(`  const catalogProductGroups = useMemo(
    () => buildCategoryProductGroups(filteredProducts, categories, t),
    [categories, filteredProducts, t],
  );`, `  const filteredGroups = useMemo(
    () => groupProductsByCategory(filteredProducts, categories, t("منتجات أخرى")),
    [categories, filteredProducts, t],
  );
  const catalogPagination = useMemo(() => paginateCategoryGroups(filteredGroups, catalogPage, CATALOG_PAGE_SIZE), [filteredGroups, catalogPage]);
  const catalogProductGroups = useMemo(
    () => groupProductsByCategory(catalogPagination.items, categories, t("منتجات أخرى")),
    [catalogPagination.items, categories, t],
  );
  const featuredGroups = useMemo(
    () => groupProductsByCategory(featuredProducts, categories, t("منتجات أخرى")),
    [featuredProducts, categories, t],
  );`);
s=s.replace('  const catalogPagination = catalogProductsQuery.pagination;\n','');
const handleStart=s.indexOf('  const handleCategoryExpansion =');
const handleEnd=s.indexOf('  const handleCatalogPageChange =',handleStart);
s=s.slice(0,handleStart)+s.slice(handleEnd);
const toggleStart=s.indexOf('            <Stack\n',s.indexOf('<Box className="page-store-details__catalog-toolbar">'));
const toggleEnd=s.indexOf('            <Box className="page-store-details__search">',toggleStart);
s=s.slice(0,toggleStart)+s.slice(toggleEnd);
s=s.replace('          <ProductGrid\n            products={featuredProducts}', '          <CategoryProductSections\n            groups={featuredGroups}\n            scope="store-featured-products"');
s=s.replace('            scrollAnchorScope="store-featured-products"\n','');
const bodyStart=s.indexOf('        <Box className="page-store-details__catalog-body">');
const bodyEnd=s.indexOf('\n        </Box>',bodyStart);
if(bodyStart<0||bodyEnd<0) throw new Error('Catalog body missing');
s=s.slice(0,bodyStart)+`        {allProductGroups.length > 0 && <Box component="nav" aria-label={t("التصنيفات")} className="store-category-nav">
          <AppButton variant={selectedCategoryId === "all" ? "contained" : "outlined"}
            aria-pressed={selectedCategoryId === "all"} onClick={() => { setSelectedCategoryId("all"); setCatalogPage(1); }}>
            {t("كل الفئات")}
          </AppButton>
          {allProductGroups.map(group => <AppButton key={group.id}
            variant={selectedCategoryId === group.id ? "contained" : "outlined"}
            aria-pressed={selectedCategoryId === group.id} onClick={() => { setSelectedCategoryId(group.id); setCatalogPage(1); }}>
            {group.name} ({group.products.length})
          </AppButton>)}
        </Box>}
        <Box className="page-store-details__catalog-body">
          {catalogProductsQuery.isLoading ? <ProductGridSkeleton count={CATALOG_PAGE_SIZE} />
            : catalogProductsQuery.error ? <EmptyState title={t("تعذر تحميل المنتجات")} description={t("حاول تحديث الصفحة أو افتح المتجر مرة أخرى.")} />
            : filteredProducts.length ? <>
              <CategoryProductSections groups={catalogProductGroups} scope="store-catalog"
                storeSlug={resolvedStoreSlug} onAddToCart={store?.isCatalog ? undefined : handleAddToCart}
                addingProductId={addToCartUi.activeKey} disableCartActions={isOwnerPreview} linkSearch={previewSearch} />
              <ProductPagination pagination={catalogPagination} onPageChange={handleCatalogPageChange} />
            </> : <EmptyState title={t("لا توجد نتائج")} description={t("جرّب كلمة بحث أخرى أو ارجع إلى جميع التصنيفات.")} />}`+s.slice(bodyEnd);
fs.writeFileSync(file,s);
const productFile='src/pages/public/ProductsPage.jsx';
s=fs.readFileSync(productFile,'utf8');
s=s.replace('import ProductGrid, { ProductGridSkeleton }', 'import { ProductGridSkeleton }');
const start=s.indexOf('function buildPagination(');
s=s.slice(0,start)+s.slice(s.indexOf('export default function ProductsPage()',start));
fs.writeFileSync(productFile,s);
