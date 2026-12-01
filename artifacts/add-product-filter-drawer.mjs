import fs from 'node:fs';
const file = 'src/pages/public/ProductsPage.jsx';
let text = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
text = text.replace('import Box from "@mui/material/Box";', `import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";`);
text = text.replace('const { t, language } = useStorefrontLanguage();', `const { t, language, dir } = useStorefrontLanguage();
  const compactFilters = useMediaQuery("(max-width: 1199px)");
  const [filtersOpen, setFiltersOpen] = useState(false);`);
const start = text.indexOf('        <SurfaceCard className="page-products__filters">');
const end = text.indexOf('\n\n        <SurfaceCard className="page-products__results"', start);
if (start < 0 || end < 0) throw new Error('Filter block not found');
const panel = text.slice(start, end);
text = text.slice(0, start) + `        {compactFilters ? (
          <>
            <AppButton variant="outlined" startIcon={<FilterAltRoundedIcon />}
              aria-expanded={filtersOpen} aria-controls="products-filter-drawer"
              onClick={() => setFiltersOpen(true)} className="page-products__filter-toggle">
              {t("البحث والفلاتر")}
            </AppButton>
            <Drawer anchor={dir === "ltr" ? "left" : "right"} open={filtersOpen}
              onClose={() => setFiltersOpen(false)}
              slotProps={{ paper: { id: "products-filter-drawer", className: "page-products__filter-drawer", dir,
                role: "dialog", "aria-modal": true, "aria-label": t("البحث والفلاتر") } }}>
              <Box className="page-products__drawer-head">
                <Typography variant="h6">{t("البحث والفلاتر")}</Typography>
                <IconButton aria-label={t("إغلاق الفلاتر")} onClick={() => setFiltersOpen(false)}><CloseRoundedIcon /></IconButton>
              </Box>
              {filterPanel}
              <Box className="page-products__drawer-footer">
                <AppButton fullWidth onClick={() => setFiltersOpen(false)}>{t("عرض النتائج")} ({filteredProducts.length})</AppButton>
              </Box>
            </Drawer>
          </>
        ) : filterPanel}` + text.slice(end);
const marker = '  return (\n    <Box className="storefront-page page-products">\n      <SurfaceCard variant="hero"';
if (!text.includes(marker)) throw new Error('Main return not found');
text = text.replace(marker, `  const filterPanel = (\n${panel}\n  );\n\n${marker}`);
fs.writeFileSync(file, text);
