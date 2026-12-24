import { useEffect, useRef } from "react";
import { Outlet, useLocation, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Header from "../components/layout/Header/Header.jsx";
import StoreFooter from "../components/layout/StoreFooter.jsx";
import StoreRegistrationPrompt from "../components/auth/StoreRegistrationPrompt.jsx";
import StoreFavoritesProvider from "../components/storefront/StoreFavoritesProvider.jsx";
import StoreNavigationLoader from "../components/storefront/StoreNavigationLoader.jsx";
import useStoreBySlug from "../hooks/stores/useStoreBySlug.js";
import useStorefrontLanguage from "../hooks/storefront/useStorefrontLanguage.js";
import useOwnerStorePreview from "../hooks/stores/useOwnerStorePreview.js";
import { normalizeEntityResponse } from "../utils/collections.js";
import { getCurrentCustomDomainHost } from "../utils/customDomain.js";
import useStoreBranding from "../theme/useStoreBranding.js";
import useStoreInstallManifest from "../hooks/useStoreInstallManifest.js";
import { normalizeStoreThemeTemplate } from "../constants/storeThemeTemplates.js";
import "./StoreLayout.css";
import { isAlaaStore } from "../theme/alaaTheme.js";
import "../theme/alaa.css";
import "../theme/veloura.css";
import "../theme/bilsan.css";

export default function StoreLayout() {
  const { slug = "" } = useParams();
  const location = useLocation();
  const contentRef = useRef(null);
  const theme = useTheme();
  const { t, language, dir, locale, isLanguageLoading } = useStorefrontLanguage();
  const customDomainHost = getCurrentCustomDomainHost();
  const { isOwnerPreview } = useOwnerStorePreview();
  const storeQuery = useStoreBySlug(slug, {
    enabled: Boolean(slug || customDomainHost),
    language,
    staleTime: 60000,
  });
  const store = normalizeEntityResponse(storeQuery.data);
  const effectiveSlug = slug || store?.slug || "";
  const isSallabasket = effectiveSlug.toLowerCase() === "sallabasket";
  const useBottomNavigation = useMediaQuery(theme.breakpoints.down(isSallabasket ? "lg" : "sm"));
  const hasAppNavbarTemplate =
    normalizeStoreThemeTemplate(store?.themeTemplate ?? store?.ThemeTemplate) === "O";
  const alaa = isAlaaStore(store);
  const veloura = effectiveSlug.toLowerCase() === "veloura-luxe";
  const bilsan = effectiveSlug.toLowerCase() === "bilsan-design";
  const appNavbar = Boolean(store?.id) && (alaa || useBottomNavigation || (!isSallabasket && hasAppNavbarTemplate));
  const initialLoading = isLanguageLoading || (storeQuery.isLoading && !store);

  useStoreInstallManifest(effectiveSlug);
  useStoreBranding(store);

  useEffect(() => {
    const content = contentRef.current;
    if (!content || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("store-section--revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 24px 0px" });
    const observeSections = () => {
      content.querySelectorAll("[data-scroll-section], .storefront-section").forEach((section) => {
        if (!section.classList.contains("store-section--revealed")) observer.observe(section);
      });
    };
    const mutations = new MutationObserver(observeSections);
    mutations.observe(content, { childList: true, subtree: true });
    observeSections();
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, [initialLoading, location.pathname, store?.id]);

  return (
    <Box className={`store-layout${appNavbar ? " store-layout--app-navbar" : ""}${alaa ? " store-layout--alaa" : ""}${veloura ? " store-layout--veloura" : ""}${bilsan ? " store-layout--bilsan" : ""}`} dir={dir} lang={locale} aria-busy={initialLoading || undefined}>
      {!initialLoading && <StoreFavoritesProvider
        storeId={store?.id}
        storeSlug={effectiveSlug}
        disabled={isOwnerPreview || store?.isActive === false}
      >
        <Header appNavbar={appNavbar} />
        <Box component="main" className="store-layout__content" ref={contentRef}>
          {isOwnerPreview ? (
            <Alert severity="info" className="store-layout__preview-alert">{t("هذه معاينة كتاجر. أزرار السلة والشراء معطلة هنا لعرض الواجهة فقط.")}</Alert>
          ) : null}
          <div key={location.pathname} className="store-layout__route"><Outlet /></div>
        </Box>
        <Box className="store-layout__footer" id="store-footer">
          <StoreFooter store={store} slug={effectiveSlug} />
        </Box>
        {!isOwnerPreview && store?.isActive !== false && store?.enableCustomerRegistrationPrompt === true ? (
          <StoreRegistrationPrompt store={store} slug={effectiveSlug} dir={dir} lang={locale} t={t} />
        ) : null}
      </StoreFavoritesProvider>}
      <StoreNavigationLoader store={store} contentRef={contentRef} initialLoading={initialLoading} />
    </Box>
  );
}
