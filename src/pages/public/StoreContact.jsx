import { buildInstagramMessageUrl, getStoreContactEntries } from "../../utils/storeContacts.js";
import { Link as RouterLink, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AppButton from "../../components/common/buttons/AppButton.jsx";
import EmptyState from "../../components/common/feedback/EmptyState.jsx";
import SurfaceCard from "../../components/common/cards/SurfaceCard.jsx";
import useStoreBySlug from "../../hooks/stores/useStoreBySlug.js";
import useStorefrontLanguage from "../../hooks/storefront/useStorefrontLanguage.js";
import useOwnerStorePreview from "../../hooks/stores/useOwnerStorePreview.js";
import { normalizeEntityResponse } from "../../utils/collections.js";
import useStoreBranding from "../../theme/useStoreBranding.js";
import "./StoreContact.css";

export default function StoreContact() {
  const { slug } = useParams();
  const { buildStorePreviewPath } = useOwnerStorePreview();
  const { t, language } = useStorefrontLanguage();
  const storeQuery = useStoreBySlug(slug, { language });
  const store = normalizeEntityResponse(storeQuery.data);

  useStoreBranding(store);

  if (storeQuery.isLoading) {
    return (
      <Box className="storefront-page page-store-contact">
        <EmptyState title={t("جارٍ التحميل...")} />
      </Box>
    );
  }

  if (storeQuery.error || !store) {
    return (
      <Box className="storefront-page page-store-contact">
        <EmptyState title={t("تعذر فتح الصفحة")} />
      </Box>
    );
  }

  const resolvedStoreSlug = store.slug || slug || "";
  const isNoorStore = resolvedStoreSlug.toLowerCase() === "noor-home";
  const contactEntries = getStoreContactEntries(store);
  const instagramContact = contactEntries.find((entry) => entry.platform === "Instagram");

  return (
    <Box className="storefront-page page-store-contact">
      <SurfaceCard variant="hero" className="page-store-contact__hero">
        <Box className="storefront-section__copy">
          <span className="storefront-eyebrow">{t("تواصل")}</span>
          <Typography
            variant="h1"
            className="storefront-title page-store-contact__title"
          >{t("تواصل مع")} {store.name}
          </Typography>
          <Typography variant="body1" className="storefront-subtitle">{t("إذا كان لديك أي استفسار حول المنتجات أو الطلبات، يسعدنا مساعدتك.")}</Typography>

          <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap">
            {instagramContact?.url && <AppButton href={buildInstagramMessageUrl(instagramContact.username)} target="_blank" rel="noopener noreferrer" variant="contained">{t("راسلنا عبر إنستغرام")}</AppButton>}
            {isNoorStore && <AppButton href="mailto:noor@gmail.com" variant="outlined">noor@gmail.com</AppButton>}
            {isNoorStore && <AppButton href="tel:+972524177609" variant="outlined" dir="ltr">+972 52-417-7609</AppButton>}
            <AppButton
              component={RouterLink}
              to={buildStorePreviewPath(`/market/${resolvedStoreSlug}`)}
              variant="contained"
            >{t("العودة لواجهة المتجر")}</AppButton>
          </Stack>
        </Box>
      </SurfaceCard>

      <SurfaceCard className="page-store-contact__notice">
        <Typography variant="h4">{t("نحن هنا لمساعدتك")}</Typography>
        <Typography variant="body1" color="text.secondary">{t("نسعد بالرد على أسئلتك المتعلقة بالمنتجات، التوفر، والطلبات.")}</Typography>
      </SurfaceCard>
    </Box>
  );
}
