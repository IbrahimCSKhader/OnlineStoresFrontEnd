import { Navigate, useParams } from "react-router-dom";
import { Box, Typography } from "@mui/material";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import SecurityOutlined from "@mui/icons-material/SecurityOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import VerifiedOutlined from "@mui/icons-material/VerifiedOutlined";
import useStoreBySlug from "../../hooks/stores/useStoreBySlug.js";
import useStorefrontLanguage from "../../hooks/storefront/useStorefrontLanguage.js";
import useOwnerStorePreview from "../../hooks/stores/useOwnerStorePreview.js";
import useStoreBranding from "../../theme/useStoreBranding.js";
import { normalizeEntityResponse } from "../../utils/collections.js";
import { buildStorefrontPath } from "../../utils/customDomain.js";
import { resolveAssetUrl } from "../../utils/assetUrl.js";
import EmptyState from "../../components/common/feedback/EmptyState.jsx";
import "./StorePolicies.css";

const icons = { info: InfoOutlined, delivery: LocalShippingOutlined, returns: AssignmentReturnOutlined, payment: PaymentsOutlined, privacy: SecurityOutlined, support: SupportAgentOutlined, quality: VerifiedOutlined };
const localized = (value, language) => value?.[language] || value?.A || value?.E || value?.I || "";

export default function StorePolicies() {
  const { slug } = useParams();
  const { language } = useStorefrontLanguage();
  const { buildStorePreviewPath } = useOwnerStorePreview();
  const query = useStoreBySlug(slug, { language });
  const store = normalizeEntityResponse(query.data);
  useStoreBranding(store);
  if (query.isLoading) return <EmptyState title="..." />;
  if (!store) return <EmptyState title="تعذر فتح الصفحة" />;
  const policy = store.appearance?.sections?.policies;
  if (!policy?.enabled) return <Navigate replace to={buildStorePreviewPath(buildStorefrontPath(store.slug || slug))} />;
  const heading = { A: "سياسات المتجر", E: "Store policies", I: "מדיניות החנות" }[language];
  return <main className="storefront-page store-policies">
    <header className="store-policies__hero"><span>{store.name}</span><Typography component="h1" variant="h2">{heading}</Typography>{localized(policy.introduction, language) && <p>{localized(policy.introduction, language)}</p>}</header>
    <div className="store-policies__grid">{(policy.items || []).map((item, index) => { const Icon = icons[item.icon] || InfoOutlined; return <article className="store-policies__card" key={index}>
      <Icon color="primary" fontSize="large" aria-hidden />
      <Typography component="h2" variant="h4">{localized(item.title, language)}</Typography>
      <p>{localized(item.description, language)}</p>
      {item.image && <img src={resolveAssetUrl(item.image)} alt="" loading="lazy" />}
    </article>; })}</div>
  </main>;
}
