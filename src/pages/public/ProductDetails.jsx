import AlaaBookDetails from "../../components/storefront/AlaaBookDetails.jsx";
import { buildInstagramMessageUrl, getStoreContactEntries } from "../../utils/storeContacts.js";
import { useEffect, useMemo, useState } from "react";
import {
  Link as RouterLink,
  useLocation,
  useParams,
} from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import LocalMallRoundedIcon from "@mui/icons-material/LocalMallRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import AppButton from "../../components/common/buttons/AppButton.jsx";
import SurfaceCard from "../../components/common/cards/SurfaceCard.jsx";
import AppFeedbackSnackbar from "../../components/common/feedback/AppFeedbackSnackbar.jsx";
import EmptyState from "../../components/common/feedback/EmptyState.jsx";
import extractApiError from "../../utils/extractApiError.js";
import QuantityStepper from "../../components/common/inputs/QuantityStepper.jsx";
import ProductGallery from "../../components/product/ProductGallery.jsx";
import { getProductImagesForVariant } from "../../utils/productGallery.js";
import ProductGrid from "../../components/product/ProductGrid.jsx";
import ProductVariantPicker from "../../components/product/ProductVariantPicker.jsx";
import productApi from "../../API/product.api.js";
import useAddToCart from "../../hooks/cart/useAddToCart.js";
import useProductDetails from "../../hooks/products/useProductDetails.js";
import useProductsByCategory from "../../hooks/products/useProductsByCategory.js";
import useProductsBySection from "../../hooks/products/useProductsBySection.js";
import useStoreBySlug from "../../hooks/stores/useStoreBySlug.js";
import useStorefrontLanguage from "../../hooks/storefront/useStorefrontLanguage.js";
import useOwnerStorePreview from "../../hooks/stores/useOwnerStorePreview.js";
import useTransientBusyState from "../../hooks/useTransientBusyState.js";
import { normalizeEntityResponse } from "../../utils/collections.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { buildProductSnapshot } from "../../utils/guestCart.js";
import {
  getProductComparePrice,
  getActiveProductVariants,
  getProductDisplayVariant,
  getProductDisplayPrice,
  getProductOriginalPrice,
  getVariantAttributeLabel,
  getVariantEffectiveComparePrice,
  getVariantEffectivePrice,
  isProductActive,
  isProductInStock,
  normalizeProductDto,
  normalizeProductList,
} from "../../utils/products.js";
import { buildShareableStorefrontPath } from "../../utils/customDomain.js";
import { buildWhatsAppLink } from "../../utils/whatsapp.js";
import { isProductCatalogRoute } from "../../utils/scrollRestoration.js";
import useStoreBranding from "../../theme/useStoreBranding.js";
import "./ProductDetails.css";

function isPlaceholderDefaultVariant(variant) {
  if (!variant?.isDefault) {
    return false;
  }

  const name = String(variant.name || variant.Name || "").trim().toLowerCase();
  const hasPlaceholderName = !name || name === "default" || name === "افتراضي";
  const hasDescription = Boolean(
    String(variant.description || variant.Description || "").trim(),
  );
  const hasDirectImage = Boolean(
    String(variant.imageUrl || variant.ImageUrl || "").trim(),
  );
  const hasImages = Array.isArray(variant.images) && variant.images.length > 0;
  const hasAttributes =
    Array.isArray(variant.attributeValues) && variant.attributeValues.length > 0;

  return (
    hasPlaceholderName &&
    !hasDescription &&
    !hasDirectImage &&
    !hasImages &&
    !hasAttributes
  );
}

export default function ProductDetails() {
  const { slug, productId } = useParams();
  const location = useLocation();
  const { isOwnerPreview, previewSearch, buildStorePreviewPath } =
    useOwnerStorePreview();
  const { t, language } = useStorefrontLanguage();
  const [uiState, setUiState] = useState({
    productId: "",
    selectedImageIndex: 0,
    quantity: 1,
    selectedVariantId: "",
  });
  const [toast, setToast] = useState({
    id: 0,
    open: false,
    severity: "success",
    message: "",
  });

  const storeQuery = useStoreBySlug(slug, { language });
  const productQuery = useProductDetails(productId, {
    enabled: Boolean(productId),
    language,
  });

  const store = useMemo(
    () => normalizeEntityResponse(storeQuery.data),
    [storeQuery.data],
  );
  const product = useMemo(
    () => normalizeProductDto(productQuery.data),
    [productQuery.data],
  );
  const isPublicProduct = isProductActive(product);

  useStoreBranding(store);

  const relatedByCategoryQuery = useProductsByCategory(product?.categoryId, {
    enabled: Boolean(product?.categoryId) && isPublicProduct,
    language,
  });
  const relatedBySectionQuery = useProductsBySection(product?.sectionId, {
    enabled: Boolean(product?.sectionId) && !product?.categoryId && isPublicProduct,
    language,
  });

  const effectiveStoreId = store?.id || product?.storeId;
  const addToCartMutation = useAddToCart(effectiveStoreId);
  const addToCartUi = useTransientBusyState();
  const relatedAddToCartUi = useTransientBusyState();

  const variants = useMemo(
    () =>
      getActiveProductVariants(product),
    [product],
  );
  const productHasVariants =
    Boolean(product?.hasVariants) ||
    variants.length > 1 ||
    variants.some((variant) => variant.isActive !== false && !variant.isDefault);
  const selectableVariants = useMemo(() => {
    if (!productHasVariants) {
      return variants;
    }

    const visibleVariants = variants.filter(
      (variant) => !isPlaceholderDefaultVariant(variant),
    );

    return visibleVariants.length ? visibleVariants : variants;
  }, [productHasVariants, variants]);
  const defaultVariantId = useMemo(() => {
    if (!variants.length) {
      return "";
    }

    const backendDefault = variants.find(
      (variant) => String(variant.id) === String(product?.defaultVariantId),
    );
    const localDefault = variants.find((variant) => variant.isDefault);

    return (backendDefault || localDefault || variants[0])?.id || "";
  }, [product?.defaultVariantId, variants]);
  const initialSelectedVariantId = useMemo(() => {
    if (!productHasVariants) {
      return defaultVariantId;
    }

    const selectableDefault = selectableVariants.find(
      (variant) => String(variant.id) === String(defaultVariantId) &&
        (!product?.trackInventory || Number(variant.stockQuantity ?? 0) > 0),
    );

    const firstAvailable = selectableVariants.find(variant =>
      !product?.trackInventory || Number(variant.stockQuantity ?? 0) > 0);
    return (selectableDefault || firstAvailable)?.id || "";
  }, [defaultVariantId, productHasVariants, selectableVariants, product?.trackInventory]);
  const selectedImageIndex =
    uiState.productId === product?.id ? uiState.selectedImageIndex : 0;
  const quantity = uiState.productId === product?.id ? uiState.quantity : 1;
  const selectedVariantId = (() => {
    const variantCandidates = productHasVariants ? selectableVariants : variants;

    if (uiState.productId === product?.id) {
      if (productHasVariants && uiState.selectedVariantId === "") {
        return "";
      }

      if (
        variantCandidates.some(
          (item) => String(item.id) === String(uiState.selectedVariantId),
        )
      ) {
        return uiState.selectedVariantId;
      }
    }

    return initialSelectedVariantId;
  })();
  const selectedVariant =
    (productHasVariants ? selectableVariants : variants).find(
      (item) => String(item.id) === String(selectedVariantId),
    ) || null;
  const selectedShortDescription =
    selectedVariant?.description || product?.shortDescription || "";
  const images = useMemo(
    () => getProductImagesForVariant(product, productHasVariants ? selectedVariant : null),
    [product, productHasVariants, selectedVariant],
  );
  const baseDisplayPrice = Number(product?.finalPrice ?? product?.price ?? 0);
  const productDisplayPrice = productHasVariants
    ? baseDisplayPrice
    : getProductDisplayPrice(product);
  const displayPrice =
    selectedVariant
      ? getVariantEffectivePrice(selectedVariant, product)
      : productDisplayPrice;
  const comparePrice =
    selectedVariant
      ? getVariantEffectiveComparePrice(selectedVariant, product)
      : productHasVariants
        ? Number(product?.compareAtPrice ?? 0)
        : getProductComparePrice(product);
  const originalPrice = getProductOriginalPrice(product);
  const hasComparePrice = comparePrice > Number(displayPrice);
  const hasOriginalPrice =
    !productHasVariants &&
    originalPrice > Number(displayPrice) &&
    originalPrice !== comparePrice;
  const attributes = product?.attributeValues || [];
  const selectedVariantAttributes = getVariantAttributeLabel(selectedVariant);
  const selectedSku =
    selectedVariant?.sku ? selectedVariant.sku : product?.sku;
  const priceOnRequest = product.isPriceOnRequest;
  const contactEntries = getStoreContactEntries(store);
  const whatsappContact = contactEntries.find((entry) => entry.platform === "WhatsApp");
  const instagramContact = contactEntries.find((entry) => entry.platform === "Instagram");
  const quoteLink = priceOnRequest || store?.isCatalog
    ? whatsappContact
      ? buildWhatsAppLink(whatsappContact.username, t("مرحبًا، أود الاستفسار عن {0}", product.name))
      : buildInstagramMessageUrl(instagramContact?.username)
    : "";
  const quoteLabel = whatsappContact ? t("استفسر عبر واتساب") : t("راسلنا عبر إنستغرام");
  const selectableStockQuantity = selectableVariants.reduce(
    (sum, variant) => sum + Number(variant.stockQuantity || 0),
    0,
  );
  const baseStockQuantity =
    productHasVariants && selectableVariants.length
      ? selectableStockQuantity
      : Number(product.effectiveStockQuantity ?? product.stockQuantity ?? 0);
  const isAvailable = selectedVariant
    ? Boolean(selectedVariant) &&
      (!product.trackInventory || isProductInStock(product, selectedVariant))
    : productHasVariants
      ? !product.trackInventory || baseStockQuantity > 0
      : isProductInStock(product);
  const availableStock = selectedVariant
    ? Number(selectedVariant.stockQuantity ?? 0)
    : baseStockQuantity;
  const quantityMax = product.trackInventory
    ? selectedVariant
      ? selectedVariant.stockQuantity
      : product.effectiveStockQuantity ?? product.stockQuantity
    : undefined;
  const storeMismatch =
    Boolean(store?.id) &&
    Boolean(product?.storeId) &&
    String(store.id) !== String(product.storeId);
  const currentProductId = product?.id || "";

  const relatedSource = product?.categoryId
    ? relatedByCategoryQuery.data
    : relatedBySectionQuery.data;
  const relatedProducts = useMemo(
    () =>
      normalizeProductList(relatedSource)
        .filter(
          (item) => isProductActive(item) && String(item.id) !== String(currentProductId),
        )
        .slice(0, 4),
    [currentProductId, relatedSource],
  );
  const relatedProductsLoading = product?.categoryId
    ? relatedByCategoryQuery.isLoading
    : relatedBySectionQuery.isLoading;
  const productShareUrl = useMemo(() => {
    if (!store?.slug || !product?.id) {
      return "";
    }

    const pathname = buildShareableStorefrontPath(store.slug, product.id);
    return typeof window === "undefined"
      ? pathname
      : new URL(pathname, window.location.origin).toString();
  }, [product?.id, store?.slug]);
  const requestedReturnTo =
    typeof location.state?.returnTo === "string" ? location.state.returnTo : "";
  const hasCatalogReturnTarget = isProductCatalogRoute(requestedReturnTo.split("?")[0]);
  const resolvedStoreSlug = store?.slug || slug || "";
  const backTarget = hasCatalogReturnTarget
    ? requestedReturnTo
    : buildStorePreviewPath(`/market/${resolvedStoreSlug}`);
  const backTargetState =
    hasCatalogReturnTarget &&
    typeof location.state?.scrollRestoreKey === "string" &&
    location.state.scrollRestoreKey
      ? {
          restoreScroll: true,
          scrollRestoreKey: location.state.scrollRestoreKey,
        }
      : undefined;

  useEffect(() => {
    if (!productId || !isPublicProduct || storeMismatch) {
      return;
    }

    productApi.visitProduct(productId).catch(() => {
      // Ignore visit tracking errors on the public storefront.
    });
  }, [isPublicProduct, productId, storeMismatch]);

  const updateUiState = (updates) => {
    if (!product?.id) return;

    setUiState((previous) => {
      const baseState =
        previous.productId === product.id
          ? previous
          : {
              productId: product.id,
              selectedImageIndex: 0,
              quantity: 1,
              selectedVariantId: initialSelectedVariantId,
            };

      return {
        ...baseState,
        ...updates,
        productId: product.id,
      };
    });
  };

  const handleAddToCart = () => {
    if (store?.isCatalog || isOwnerPreview || !effectiveStoreId || !product?.id) {
      return;
    }

    if (productHasVariants && !selectedVariant) {
      showToast(t("يرجى اختيار نسخة المنتج قبل الإضافة إلى السلة."), "warning");
      return;
    }

    if (!isAvailable) {
      return;
    }

    addToCartUi.markBusy("main");
    addToCartMutation.mutate({
      productId: product.id,
      quantity,
      storeId: effectiveStoreId,
      variantId: selectedVariant?.id || null,
      productSnapshot: buildProductSnapshot(product, {
        variant: selectedVariant,
      }),
      debugSource: "product-details-page-main",
    });
  };

  const handleRelatedAddToCart = (relatedProduct, quantity = 1) => {
    if (store?.isCatalog || isOwnerPreview || !effectiveStoreId || !relatedProduct?.id) return false;

    const relatedVariant = getProductDisplayVariant(relatedProduct);

    relatedAddToCartUi.markBusy(relatedProduct.id);
    return addToCartMutation.mutateAsync({
      productId: relatedProduct.id,
      quantity,
      storeId: effectiveStoreId,
      variantId: relatedVariant?.id || null,
      productSnapshot: buildProductSnapshot(relatedProduct, {
        variant: relatedVariant,
      }),
      debugSource: "product-details-page-related",
    });
  };

  const showToast = (message, severity = "success") => {
    setToast({
      id: Date.now(),
      open: true,
      severity,
      message,
    });
  };

  const handleCopyProductLink = async () => {
    if (!productShareUrl) {
      showToast(t("تعذر تجهيز رابط المنتج الآن."), "error");
      return;
    }

    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error("clipboard-unavailable");
      }

      await navigator.clipboard.writeText(productShareUrl);
      showToast(t("تم نسخ رابط المنتج."), "success");
    } catch {
      showToast(t("تعذر نسخ الرابط الآن."), "error");
    }
  };

  const handleShareProduct = async () => {
    if (!productShareUrl) {
      showToast(t("تعذر تجهيز رابط المنتج الآن."), "error");
      return;
    }

    try {
      if (navigator?.share) {
        await navigator.share({
          title: product?.name || t("المنتج"),
          text: product?.shortDescription || product?.name || "",
          url: productShareUrl,
        });
        return;
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        return;
      }
    }

    await handleCopyProductLink();
  };

  const handleToastClose = () => {
    setToast((current) => ({ ...current, open: false }));
  };

  if (storeQuery.isLoading || productQuery.isLoading) {
    return (
      <Box className="storefront-page page-product-details">
        <EmptyState title={t("جارٍ التحميل...")} />
      </Box>
    );
  }

  if (storeQuery.error || productQuery.error || !store || !product || storeMismatch || !isPublicProduct) {
    return (
      <Box className="storefront-page page-product-details">
        <EmptyState
          title={t("تعذر عرض المنتج")}
          description={t("ربما لم يعد هذا المنتج متاحًا أو أن الرابط غير صحيح.")}
          action={
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent="center">
              <AppButton
                component={RouterLink}
                to={backTarget}
                state={backTargetState}
                variant="contained"
              >{t("العودة إلى المتجر")}</AppButton>
            </Stack>
          }
        />
      </Box>
    );
  }

  return (
    <Box className="storefront-page page-product-details">
      <AppFeedbackSnackbar toast={addToCartMutation.isError
        ? { open: true, severity: "error", message: extractApiError(addToCartMutation.error, t("تعذر إضافة المنتج إلى السلة. حاول مرة أخرى.")) }
        : toast} onClose={() => { addToCartMutation.reset?.(); handleToastClose(); }} />

      {addToCartMutation.isError ? (
        <Alert severity="error">{t("تعذر إضافة المنتج إلى السلة. حاول مرة أخرى.")}</Alert>
      ) : null}

      {addToCartMutation.isSuccess ? (
        <Alert severity="success">{t("تمت إضافة المنتج إلى السلة.")}</Alert>
      ) : null}

      <SurfaceCard variant="hero" className="page-product-details__hero">
        <Box className="storefront-section__head">
          <Box className="storefront-section__copy">
            <span className="storefront-eyebrow">{t("المنتج")}</span>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              flexWrap="wrap"
              className="page-product-details__crumbs"
            >
              <AppButton
                component={RouterLink}
                to={backTarget}
                state={backTargetState}
                variant="text"
              >
                {store.name}
              </AppButton>
              {product.categoryId ? (
                <>
                  <Typography variant="body2" color="text.secondary">
                    /
                  </Typography>
                  <AppButton
                    component={RouterLink}
                    to={buildStorePreviewPath(
                      `/market/${resolvedStoreSlug}/category/${product.categoryId}`,
                    )}
                    variant="text"
                  >
                    {product.categoryName || t("التصنيف")}
                  </AppButton>
                </>
              ) : null}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <AppButton
              component={RouterLink}
              to={backTarget}
              state={backTargetState}
              variant="outlined"
              startIcon={<ArrowBackRoundedIcon fontSize="small" />}
            >{t("العودة إلى المتجر")}</AppButton>
            {!store?.isCatalog && (isOwnerPreview ? (
              <AppButton variant="text" disabled>{t("السلة")}</AppButton>
            ) : (
              <AppButton
                component={RouterLink}
                to={buildStorePreviewPath(`/market/${resolvedStoreSlug}/cart`)}
                variant="text"
              >{t("السلة")}</AppButton>
            ))}
          </Stack>
        </Box>
      </SurfaceCard>

      <Box className="storefront-grid page-product-details__layout">
        <Box className="storefront-grid__span-5 page-product-details__gallery-wrap">
          <SurfaceCard className="page-product-details__gallery-card">
            <ProductGallery
              images={images}
              productName={product.name}
              selectedImageIndex={selectedImageIndex}
              onSelectImage={(index) => updateUiState({ selectedImageIndex: index })}
            />
          </SurfaceCard>
        </Box>

        <Box className="storefront-grid__span-7 page-product-details__content-wrap">
          <SurfaceCard className="page-product-details__content-card">
            <Stack spacing={2}>
              <Box className="storefront-stack">
                <Typography variant="h2" className="page-product-details__title">
                  {product.name}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  className="page-product-details__lead"
                >
                  {selectedShortDescription}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip icon={<StorefrontRoundedIcon />} label={store.name} />
                {product.categoryName ? (
                  <Chip
                    component={RouterLink}
                    to={buildStorePreviewPath(
                      `/market/${resolvedStoreSlug}/category/${product.categoryId}`,
                    )}
                    clickable
                    label={product.categoryName}
                    variant="outlined"
                  />
                ) : null}
                {product.sectionName ? <Chip label={product.sectionName} variant="outlined" /> : null}
                {product.hasDiscount ? (
                  <Chip
                    label={
                      product.discountPercentage > 0
                        ? t("خصم {0}%", Math.round(product.discountPercentage))
                        : t("عرض متاح")
                    }
                    color="warning"
                    variant="outlined"
                  />
                ) : null}
                {product.isWholesalePriceApplied ? (
                  <Chip label={t("تم تطبيق سعر العميل")} color="success" variant="outlined" />
                ) : null}
              </Stack>

              <Box className="page-product-details__price-wrap">
                <Typography variant="h3" className="page-product-details__price">
                  {priceOnRequest ? t("السعر عند الاستفسار") : formatCurrency(displayPrice)}
                </Typography>
                {hasComparePrice ? (
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    className="page-product-details__compare"
                  >
                    {formatCurrency(comparePrice)}
                  </Typography>
                ) : null}
              </Box>

              {hasOriginalPrice ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  className="page-product-details__price-note"
                >{t("السعر قبل خصم العميل:")} {formatCurrency(originalPrice)}
                </Typography>
              ) : null}

              {!priceOnRequest && <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip
                  icon={<Inventory2RoundedIcon fontSize="small" />}
                  label={
                    isAvailable
                      ? product.trackInventory && availableStock > 0
                        ? t("المتوفر: {0}", availableStock)
                        : t("متوفر الآن")
                      : t("غير متوفر حالياً")
                  }
                  color={isAvailable ? "default" : "warning"}
                  variant="outlined"
                />
              </Stack>}

              <Divider />

              <ProductVariantPicker
                variants={productHasVariants ? selectableVariants : []}
                selectedVariantId={selectedVariantId}
                product={product}
                allowClear={Boolean(selectedVariant)}
                onClear={() =>
                  updateUiState({
                    selectedVariantId: "",
                    selectedImageIndex: 0,
                    quantity: 1,
                  })
                }
                onChange={(variantId) =>
                  updateUiState({
                    selectedVariantId: variantId,
                    selectedImageIndex: 0,
                    quantity: 1,
                  })
                }
              />

              {productHasVariants && selectedVariant && !isAvailable ? (
                <Alert severity="warning">{t("هذه النسخة غير متوفرة حالياً.")}</Alert>
              ) : null}

              {selectedSku || selectedVariantAttributes ? (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {selectedSku ? <Chip label={`SKU: ${selectedSku}`} variant="outlined" /> : null}
                  {selectedVariantAttributes ? (
                    <Chip label={selectedVariantAttributes} variant="outlined" />
                  ) : null}
                </Stack>
              ) : null}

              <Box className="page-product-details__purchase">
                {!store?.isCatalog && <>
                <Typography variant="subtitle1" className="page-product-details__block-title">{t("الكمية")}</Typography>

                <QuantityStepper
                  decreaseLabel={t("تقليل الكمية")}
                  increaseLabel={t("زيادة الكمية")}
                  value={quantity}
                  min={1}
                  max={quantityMax}
                  disabled={isOwnerPreview || !isAvailable}
                  onChange={(nextValue) => updateUiState({ quantity: nextValue })}
                />

                </>}

                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {quoteLink && <AppButton href={quoteLink} target="_blank" rel="noopener noreferrer">
                    {quoteLabel}
                  </AppButton>}
                  {!store?.isCatalog && <>
                  <AppButton
                    variant="contained"
                    loading={addToCartUi.activeKey === "main"}
                    loadingLabel={t("جارٍ الإضافة")}
                    onClick={handleAddToCart}
                    startIcon={<LocalMallRoundedIcon fontSize="small" />}
                    sx={{ minWidth: { xs: "100%", sm: 220 } }}
                    disabled={isOwnerPreview || !isAvailable || (productHasVariants && !selectedVariant)}
                  >{t("أضف إلى السلة")}</AppButton>
                  {isOwnerPreview ? (
                    <AppButton variant="outlined" disabled>{t("اذهب إلى الدفع")}</AppButton>
                  ) : (
                    <AppButton
                      component={RouterLink}
                      to={buildStorePreviewPath(`/market/${resolvedStoreSlug}/checkout`)}
                      variant="outlined"
                      disabled={!isAvailable || (productHasVariants && !selectedVariant)}
                    >{t("اذهب إلى الدفع")}</AppButton>
                  )}
                  </>}
                  <AppButton variant="outlined" onClick={handleCopyProductLink}>{t("نسخ الرابط")}</AppButton>
                  <AppButton variant="text" onClick={handleShareProduct}>{t("مشاركة")}</AppButton>
                </Stack>
              </Box>

              {product.description ? (
                <>
                  <Divider />
                  <Box className="page-product-details__description">
                    <Typography variant="subtitle1" className="page-product-details__block-title">{t("وصف المنتج")}</Typography>
                    <Typography variant="body1" color="text.secondary">
                      {product.description}
                    </Typography>
                  </Box>
                </>
              ) : null}

              <AlaaBookDetails store={store} product={product} />

              {attributes.length ? (
                <>
                  <Divider />
                  <Box className="page-product-details__attributes">
                    <Typography variant="subtitle1" className="page-product-details__block-title">{t("المواصفات")}</Typography>
                    <Box className="page-product-details__attribute-list">
                      {attributes.map((item) => (
                        <Box
                          key={item.id ?? `${item.attributeName}-${item.value}`}
                          className="page-product-details__attribute-item"
                        >
                          <Typography variant="body2" color="text.secondary">
                            {item.attributeName || t("معلومة")}
                          </Typography>
                          <Typography variant="body2" fontWeight={700}>
                            {item.value}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </>
              ) : null}
            </Stack>
          </SurfaceCard>
        </Box>
      </Box>

      <Box
        className="storefront-section"
        id="related-products"
        data-scroll-section
      >
        <Box className="storefront-section__head">
          <Box className="storefront-section__copy">
            <span className="storefront-eyebrow">{t("منتجات")}</span>
            <Typography variant="h3">{t("منتجات مشابهة")}</Typography>
          </Box>
        </Box>

        {relatedProductsLoading ? (
          <EmptyState title={t("جارٍ تحميل المنتجات المشابهة...")} />
        ) : relatedProducts.length ? (
          <ProductGrid
            products={relatedProducts}
            storeSlug={store.slug}
            onAddToCart={store?.isCatalog ? undefined : handleRelatedAddToCart}
            addingProductId={relatedAddToCartUi.activeKey}
            disableCartActions={isOwnerPreview}
            linkSearch={previewSearch}
            scrollAnchorScope="related-products"
          />
        ) : (
          <EmptyState title={t("لا توجد منتجات مشابهة")} />
        )}
      </Box>
    </Box>
  );
}
