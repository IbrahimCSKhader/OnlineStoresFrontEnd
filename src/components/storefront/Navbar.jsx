import { isAlaaStore } from "../../theme/alaaTheme.js";
import storeLocationsLabel from "../../utils/storeLocationsLabel.js";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useMemo, useState } from "react";
import { NavLink, matchPath, useLocation, useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import AppButton from "../common/buttons/AppButton.jsx";
import ContactDeveloperButton from "../common/ContactDeveloperButton.jsx";
import { useAppThemeVariant } from "../../theme/AppThemeProvider.jsx";
import { themeCatalog } from "../../theme/tokens.js";
import useAuth from "../../hooks/auth/useAuth.js";
import useCart from "../../hooks/cart/useCart.js";
import useOffers from "../../hooks/offers/useOffers.js";
import useLogout from "../../hooks/auth/useLogout.js";
import useStoreBySlug from "../../hooks/stores/useStoreBySlug.js";
import useStorefrontLanguage from "../../hooks/storefront/useStorefrontLanguage.js";
import useOwnerLanguage from "../../hooks/storefront/useOwnerLanguage.js";
import OwnerLanguageMenu from "./OwnerLanguageMenu.jsx";
import StorefrontLanguageMenu from "./StorefrontLanguageMenu.jsx";
import StoreFavoritesButton from "./StoreFavoritesButton.jsx";
import useOwnerStore from "../../hooks/stores/useOwnerStore.js";
import useOwnerStorePreview from "../../hooks/stores/useOwnerStorePreview.js";
import useStorefrontSession from "../../hooks/auth/useStorefrontSession.js";
import useDocumentBranding from "../../hooks/useDocumentBranding.js";
import {
  SITE_BRAND_ASSET_PATH,
  SITE_BRAND_NAME,
} from "../../constants/siteBranding.js";
import { normalizeEntityResponse } from "../../utils/collections.js";
import { resolveStoreLogoUrl } from "../../utils/assetUrl.js";
import {
  getLandingPath,
  isOwnerRole,
  isSuperAdminRole,
} from "../../utils/roles.js";
import { getOwnerSessionStoreScope } from "../../utils/storeOwnerScope.js";
import { buildStoreCustomerAuthState } from "../../utils/storeCustomerAuth.js";
import { normalizeCartResponse } from "../../utils/storefront.js";
import {
  buildStorefrontPath,
  getCurrentCustomDomainHost,
} from "../../utils/customDomain.js";
import "./Navbar.css";
import "./AppNavbar.css";

function buildNavItems(activeStoreSlug, copy, offersLabel, locationsLabel, policiesLabel) {
  if (activeStoreSlug) {
    return [
      { to: buildStorefrontPath(activeStoreSlug), label: copy.home, exact: true },
      { to: buildStorefrontPath(activeStoreSlug, "/products"), label: copy.products },
      ...(offersLabel ? [{ to: buildStorefrontPath(activeStoreSlug, "/offers"), label: offersLabel }] : []),
      ...(locationsLabel ? [{ to: buildStorefrontPath(activeStoreSlug, "/locations"), label: locationsLabel }] : []),
      ...(policiesLabel ? [{ to: buildStorefrontPath(activeStoreSlug, "/policies"), label: policiesLabel }] : []),
      { to: buildStorefrontPath(activeStoreSlug, "/about"), label: copy.about },
      { to: buildStorefrontPath(activeStoreSlug, "/contact"), label: copy.contact },
    ];
  }

  return [
    { to: "/", label: "الرئيسية", exact: true },
    { to: "/market", label: "المتاجر" },
    { to: "/about", label: "من نحن" },
    { to: "/contact", label: "تواصل" },
  ];
}

function renderThemeModeIcon(mode) {
  return mode === "dark" ? <DarkModeRoundedIcon /> : <WbSunnyRoundedIcon />;
}

function buildThemeOption(value) {
  const profile = themeCatalog[value];

  if (!profile) {
    return null;
  }

  return {
    value,
    label: profile.navigationLabel || (profile.mode === "dark" ? "ليلي" : "صباحي"),
    mode: profile.mode,
  };
}

function getCustomerInitials(user) {
  return [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((value) => String(value).trim()[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ThemeToggleButton({ variant, onSelect, options, className }) {
  const storefrontLanguage = useStorefrontLanguage();
  const ownerLanguage = useOwnerLanguage();
  const { t } = ownerLanguage.enabled ? ownerLanguage : storefrontLanguage;
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);
  const activeTheme = options.find((option) => option.value === variant) ?? options[0];

  if (!options.length || options.length <= 1) {
    return null;
  }

  const activeThemeIcon = renderThemeModeIcon(activeTheme.mode);

  return (
    <>
      <IconButton
        className={["store-navbar__icon-button", className || ""]
          .filter(Boolean)
          .join(" ")}
        aria-label={t("الثيمات")}
        aria-controls={menuOpen ? "theme-picker-menu" : undefined}
        aria-expanded={menuOpen ? "true" : undefined}
        aria-haspopup="menu"
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        {activeThemeIcon}
      </IconButton>

      <Menu
        id="theme-picker-menu"
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ className: "store-navbar__theme-menu" }}
        MenuListProps={{
          className: "store-navbar__theme-menu-list",
          "aria-label": t("خيارات الثيم"),
        }}
      >
        <Box className="store-navbar__theme-options">
          {options.map((option) => (
            <IconButton
              key={option.value}
              className={[
                "store-navbar__theme-option",
                option.value === variant
                  ? "store-navbar__theme-option--active"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={t(option.mode === "dark" ? "ليلي" : "صباحي")}
              title={t(option.mode === "dark" ? "ليلي" : "صباحي")}
              onClick={() => {
                onSelect(option.value);
                setAnchorEl(null);
              }}
            >
              {renderThemeModeIcon(option.mode)}
            </IconButton>
          ))}
        </Box>
      </Menu>
    </>
  );
}

function NavLinks({ items, onNavigate, drawer = false, resolveTo }) {
  const location = useLocation();

  return items.map((item) => {
    const isActive =
      location.pathname === item.to ||
      (!item.exact &&
        item.to !== "/" &&
        location.pathname.startsWith(`${item.to}/`));

    return (
      <NavLink
        key={item.to}
        to={resolveTo ? resolveTo(item.to) : item.to}
        className={[
          "store-navbar__link",
          isActive ? "store-navbar__link--active" : "",
          drawer ? "store-navbar__link--drawer" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={onNavigate}
      >
        {item.label}
      </NavLink>
    );
  });
}

export default function Navbar({ appNavbar = false }) {
  const theme = useTheme();
  const isCompactHeader = useMediaQuery(theme.breakpoints.down("lg"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const { variant, setVariant, availableVariants } = useAppThemeVariant();
  const {
    isAuthenticated,
    isPlatformAuthenticated,
    isStoreCustomer,
    platformRole,
    platformUser,
    storeCustomer,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isOwnerPreview, buildStorePreviewPath } = useOwnerStorePreview();
  const storefrontLanguage = useStorefrontLanguage();
  const ownerLanguage = useOwnerLanguage();
  const { t, language, copy, dir, locale } = ownerLanguage.enabled ? ownerLanguage : storefrontLanguage;
  const profileMenuOpen = Boolean(profileAnchorEl);
  const isOwnerDashboardRoute = location.pathname.startsWith("/owner");

  const storeRouteMatch = useMemo(
    () =>
      matchPath("/market/:slug/*", location.pathname) ??
      matchPath("/market/:slug", location.pathname),
    [location.pathname],
  );
  const routeStoreSlug = storeRouteMatch?.params?.slug || "";
  const customDomainHost = getCurrentCustomDomainHost();
  const storeQuery = useStoreBySlug(routeStoreSlug, {
    enabled: Boolean(routeStoreSlug || customDomainHost),
    language,
    staleTime: 60000,
  });
  const activeStore = useMemo(
    () => normalizeEntityResponse(storeQuery.data),
    [storeQuery.data],
  );
  const activeStoreSlug = routeStoreSlug || activeStore?.slug || "";
  const storefrontOffers = useOffers(!isOwnerDashboardRoute && (routeStoreSlug || customDomainHost) ? activeStore?.id : undefined);
  const hasStoreOffers = (storefrontOffers.data || []).some(offer => Number(offer.type) === 1);
  const isOwnerPlatformUser =
    isPlatformAuthenticated && isOwnerRole(platformRole);
  const ownerSessionScope = getOwnerSessionStoreScope(platformUser);
  const ownerUserStoreId = ownerSessionScope.storeId;
  const ownerUserStoreSlug = ownerSessionScope.storeSlug;
  const ownerStoreQuery = useOwnerStore({
    enabled: isOwnerPlatformUser && isOwnerDashboardRoute,
    staleTime: 60000,
  });
  const ownerStore = ownerStoreQuery.ownerStore;
  const isScopedOwnerDashboard =
    isOwnerDashboardRoute && isOwnerPlatformUser;
  const ownerScopedStoreId = String(
    ownerUserStoreId || (isOwnerDashboardRoute ? ownerStore?.id : "") || "",
  ).trim();
  const ownerScopedStoreSlug = String(
    ownerUserStoreSlug || (isOwnerDashboardRoute ? ownerStore?.slug : "") || "",
  )
    .trim()
    .toLowerCase();
  const activeStoreId = String(activeStore?.id || "").trim();
  const normalizedActiveStoreSlug = String(activeStoreSlug || "")
    .trim()
    .toLowerCase();
  const isViewingOwnedStore =
    (
      Boolean(activeStoreId) &&
      Boolean(ownerScopedStoreId) &&
      activeStoreId === ownerScopedStoreId
    ) ||
    (
      Boolean(normalizedActiveStoreSlug) &&
      Boolean(ownerScopedStoreSlug) &&
      normalizedActiveStoreSlug === ownerScopedStoreSlug
    );
  const shouldTreatPlatformUserAsGuestOnStorefront =
    Boolean(activeStoreSlug) &&
    isPlatformAuthenticated &&
    !isSuperAdminRole(platformRole) &&
    !isViewingOwnedStore &&
    !isScopedOwnerDashboard;
  const canShowPlatformDashboardButton =
    isPlatformAuthenticated &&
    (isSuperAdminRole(platformRole) || isViewingOwnedStore);
  const currentBrandStore = isScopedOwnerDashboard ? ownerStore : activeStore;
  const storeBrandLogo = resolveStoreLogoUrl(currentBrandStore);
  const activeStoreLogo =
    storeBrandLogo ||
    (!activeStoreSlug && !isScopedOwnerDashboard ? SITE_BRAND_ASSET_PATH : "");
  const brandHref = isScopedOwnerDashboard
    ? "/owner"
    : activeStoreSlug
      ? buildStorePreviewPath(buildStorefrontPath(activeStoreSlug))
      : "/";
  const brandEyebrow = isScopedOwnerDashboard ? t("لوحة المتجر") : "";
  const brandName = activeStore?.name || t("السوق");
  const resolvedBrandName =
    currentBrandStore?.name || (isScopedOwnerDashboard ? t("متجرك") : brandName);
  const fallbackBrandName = activeStore?.name || SITE_BRAND_NAME;
  const resolvedDisplayBrandName =
    currentBrandStore?.name ||
    (isScopedOwnerDashboard ? resolvedBrandName : fallbackBrandName);
  const navItems = useMemo(
    () => (isScopedOwnerDashboard ? [] : buildNavItems(activeStoreSlug, copy, hasStoreOffers ? t("العروض") : null, activeStore?.appearance?.sections?.showLocations === true ? storeLocationsLabel(activeStore?.slug || activeStoreSlug, language) : null, activeStore?.appearance?.sections?.policies?.enabled ? ({A:"سياسات المتجر",E:"Store policies",I:"מדיניות החנות"}[language]) : null)),
    [activeStoreSlug, copy, isScopedOwnerDashboard, hasStoreOffers, t, activeStore, language],
  );
  const shouldHideThemeToggle = false;
  const themeOptions = useMemo(
    () =>
      availableVariants.map(buildThemeOption).filter(Boolean),
    [availableVariants],
  );
  const loginPath = activeStoreSlug
    ? buildStorefrontPath(activeStoreSlug, "/login")
    : "/auth/login";
  const registerPath = activeStoreSlug
    ? buildStorefrontPath(activeStoreSlug, "/register")
    : "/auth/register";
  const cartPath = activeStoreSlug
    ? buildStorePreviewPath(buildStorefrontPath(activeStoreSlug, "/cart"))
    : "/market";
  const { hasScopedStorefrontSession, useLocalGuestCart } =
    useStorefrontSession(activeStore?.id, activeStoreSlug);

  const isStoreCustomerSignedIn =
    !isOwnerPreview &&
    Boolean(activeStoreSlug) &&
    isAuthenticated &&
    isStoreCustomer &&
    hasScopedStorefrontSession;
  const canAccessStoreCart = Boolean(activeStoreSlug) && !isOwnerPreview && !activeStore?.isCatalog;
  const shouldShowStoreRegisterLink =
    !activeStoreSlug && !customDomainHost && !isScopedOwnerDashboard;

  const logoutMutation = useLogout({
    onSettled: () => {
      const nextPath = isScopedOwnerDashboard
        ? ownerStore?.slug
          ? buildStorefrontPath(ownerStore.slug)
          : "/"
        : activeStoreSlug
          ? buildStorefrontPath(activeStoreSlug)
          : "/";
      navigate(nextPath, { replace: true });
    },
  });

  const cartQuery = useCart(activeStore?.id, {
    enabled: canAccessStoreCart && Boolean(activeStore?.id),
    autoCreateSession: false,
    staleTime: 30000,
  });
  const cart = useMemo(
    () => normalizeCartResponse(cartQuery.data),
    [cartQuery.data],
  );
  const cartItemCount =
    hasScopedStorefrontSession || useLocalGuestCart ? cart.itemCount || 0 : 0;
  const documentBrandTitle = activeStoreSlug
    ? activeStore?.name || SITE_BRAND_NAME
    : isScopedOwnerDashboard
      ? currentBrandStore?.name || SITE_BRAND_NAME
      : SITE_BRAND_NAME;
  const documentBrandIcon = activeStoreSlug
    ? storeBrandLogo || SITE_BRAND_ASSET_PATH
    : isScopedOwnerDashboard
      ? storeBrandLogo || SITE_BRAND_ASSET_PATH
      : SITE_BRAND_ASSET_PATH;

  useDocumentBranding({
    title: documentBrandTitle,
    iconHref: documentBrandIcon,
  });

  const storeCustomerAuthState =
    activeStore?.id && activeStoreSlug
      ? buildStoreCustomerAuthState({
          storeId: activeStore.id,
          storeSlug: activeStoreSlug,
          storeName: activeStore.name,
          redirectTo: location.pathname,
        })
      : undefined;

  const dashboardPath = getLandingPath(platformRole);
  const dashboardLabel = isSuperAdminRole(platformRole)
    ? copy.dashboard
    : isOwnerRole(platformRole)
      ? copy.ownerDashboard
      : copy.storefront;

  const customerDisplayName =
    storeCustomer?.fullName?.trim() ||
    [storeCustomer?.firstName, storeCustomer?.lastName].filter(Boolean).join(" ").trim() ||
    t("الزبون");
  const customerEmail = storeCustomer?.email || "";
  const customerStoreLabel =
    currentBrandStore?.name || storeCustomerAuthState?.storeName || "";
  const customerInitials = getCustomerInitials(storeCustomer);

  const closeProfileMenu = () => setProfileAnchorEl(null);

  const handleLogout = () => {
    closeProfileMenu();
    setDrawerOpen(false);
    logoutMutation.mutate();
  };

  const renderBrandVisual = (drawer = false) => {
    if (activeStoreLogo) {
      return (
        <img
          src={activeStoreLogo}
          alt={`${resolvedDisplayBrandName} logo`}
          className={[
            "store-navbar__brand-logo",
            drawer ? "store-navbar__brand-logo--drawer" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        />
      );
    }

    return (
      <Box
        className={[
          "store-navbar__brand-mark",
          drawer ? "store-navbar__brand-mark--drawer" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden
      >
        <StorefrontRoundedIcon fontSize="small" />
      </Box>
    );
  };

  const renderCartButton = (drawer = false) => {
    if (activeStore?.isCatalog) return null;
    const cartIcon = (
      <Badge
        badgeContent={cartItemCount}
        color="primary"
        overlap="circular"
        invisible={!cartItemCount}
      >
        <ShoppingCartRoundedIcon fontSize="small" />
      </Badge>
    );

    if (drawer) {
      if (!activeStoreSlug) return null;

      if (isOwnerPreview) {
        return (
          <AppButton
            variant="outlined"
            startIcon={<ShoppingCartRoundedIcon fontSize="small" />}
            fullWidth
            disabled
          >{t("السلة")}</AppButton>
        );
      }

      return (
        <AppButton
          component={NavLink}
          to={cartPath}
          onClick={() => setDrawerOpen(false)}
          variant="outlined"
          startIcon={cartIcon}
          fullWidth
        >{t("السلة")}</AppButton>
      );
    }

    if (!activeStoreSlug) return null;
    if (appNavbar) {
      return (
        <IconButton
          {...(isOwnerPreview ? { disabled: true } : { component: NavLink, to: cartPath })}
          className="app-navbar__action app-navbar__cart"
          aria-label={t("السلة")}
        >
          <span className="app-navbar__cart-icon">{cartIcon}</span>
          <span className="app-navbar__label">{t("السلة")}</span>
        </IconButton>
      );
    }


    if (isOwnerPreview) {
      return (
        <IconButton
          className="store-navbar__icon-button store-navbar__cart-button"
          aria-label={t("السلة معطلة في وضع المعاينة")}
          disabled
        >
          {cartIcon}
        </IconButton>
      );
    }

    return (
      <IconButton
        component={NavLink}
        to={cartPath}
        className="store-navbar__icon-button store-navbar__cart-button"
        aria-label={t("السلة")}
      >
        {cartIcon}
      </IconButton>
    );
  };

  const renderStoreCustomerProfileMenu = () => {
    if (!isStoreCustomerSignedIn) {
      return null;
    }

    return (
      <>
        <IconButton
          className="store-navbar__profile-trigger"
          aria-label={t("بيانات الحساب")}
          aria-controls={
            profileMenuOpen ? "store-customer-profile-menu" : undefined
          }
          aria-expanded={profileMenuOpen ? "true" : undefined}
          aria-haspopup="menu"
          onClick={(event) => setProfileAnchorEl(event.currentTarget)}
        >
          <Avatar className="store-navbar__profile-avatar">
            {customerInitials || <PersonRoundedIcon fontSize="small" />}
          </Avatar>
        </IconButton>

        <Menu
          id="store-customer-profile-menu"
          anchorEl={profileAnchorEl}
          open={profileMenuOpen}
          onClose={closeProfileMenu}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          PaperProps={{ className: "store-navbar__profile-menu" }}
          MenuListProps={{
            className: "store-navbar__profile-menu-list",
            "aria-label": t("بيانات حساب الزبون"),
          }}
        >
          <Box className="store-navbar__profile-menu-head">
            <Avatar className="store-navbar__profile-avatar store-navbar__profile-avatar--large">
              {customerInitials || <PersonRoundedIcon fontSize="small" />}
            </Avatar>
            <Box className="store-navbar__profile-copy">
              <Typography
                variant="subtitle2"
                className="store-navbar__profile-name"
              >
                {customerDisplayName}
              </Typography>
              {customerEmail ? (
                <Typography variant="caption" color="text.secondary">
                  {customerEmail}
                </Typography>
              ) : null}
            </Box>
          </Box>

          {customerStoreLabel || storeCustomer?.storeCustomerId ? <Divider /> : null}

          {customerStoreLabel ? (
            <Box className="store-navbar__profile-info">
              <StorefrontRoundedIcon fontSize="small" />
              <Box>
                <Typography variant="caption" color="text.secondary">{t("المتجر الحالي")}</Typography>
                <Typography variant="body2">{customerStoreLabel}</Typography>
              </Box>
            </Box>
          ) : null}

          {customerEmail ? (
            <Box className="store-navbar__profile-info">
              <EmailRoundedIcon fontSize="small" />
              <Box>
                <Typography variant="caption" color="text.secondary">{t("البريد الإلكتروني")}</Typography>
                <Typography variant="body2">{customerEmail}</Typography>
              </Box>
            </Box>
          ) : null}

          {storeCustomer?.storeCustomerId ? (
            <Box className="store-navbar__profile-info">
              <PersonRoundedIcon fontSize="small" />
              <Box>
                <Typography variant="caption" color="text.secondary">{t("رقم الحساب")}</Typography>
                <Typography
                  variant="body2"
                  className="store-navbar__profile-id"
                >
                  {String(storeCustomer.storeCustomerId).slice(0, 8)}
                </Typography>
              </Box>
            </Box>
          ) : null}

          <Divider />

          <MenuItem component={NavLink} to={buildStorefrontPath(activeStoreSlug, "/profile")} onClick={closeProfileMenu}>
            <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon>{t("الملف الشخصي")}
          </MenuItem>
          {!activeStore?.isCatalog && <MenuItem
            component={NavLink}
            to={cartPath}
            onClick={closeProfileMenu}
            className="store-navbar__profile-item"
          >
            <ListItemIcon>
              <ShoppingCartRoundedIcon fontSize="small" />
            </ListItemIcon>{t("السلة")}</MenuItem>}

          <MenuItem
            component={NavLink}
            to={brandHref}
            onClick={closeProfileMenu}
            className="store-navbar__profile-item"
          >
            <ListItemIcon>
              <StorefrontRoundedIcon fontSize="small" />
            </ListItemIcon>{t("واجهة المتجر")}</MenuItem>

          <MenuItem
            onClick={handleLogout}
            className="store-navbar__profile-item"
          >
            <ListItemIcon>
              <LogoutRoundedIcon fontSize="small" />
            </ListItemIcon>{t("تسجيل الخروج")}</MenuItem>
        </Menu>
      </>
    );
  };

  const renderStoreCustomerDrawerPanel = () => {
    if (!isStoreCustomerSignedIn) {
      return null;
    }

    return (
      <Box className="store-navbar__profile-panel">
        <Box className="store-navbar__profile-panel-head">
          <Avatar className="store-navbar__profile-avatar store-navbar__profile-avatar--large">
            {customerInitials || <PersonRoundedIcon fontSize="small" />}
          </Avatar>
          <Box className="store-navbar__profile-copy">
            <Typography
              variant="subtitle2"
              className="store-navbar__profile-name"
            >
              {customerDisplayName}
            </Typography>
            {customerEmail ? (
              <Typography variant="caption" color="text.secondary">
                {customerEmail}
              </Typography>
            ) : null}
          </Box>
        </Box>

        {customerStoreLabel ? (
          <Typography variant="body2" color="text.secondary">
            {customerStoreLabel}
          </Typography>
        ) : null}

        <Stack spacing={1}>
          <AppButton component={NavLink} to={buildStorefrontPath(activeStoreSlug, "/profile")} onClick={() => setDrawerOpen(false)} variant="outlined" fullWidth>{t("الملف الشخصي")}</AppButton>
          {renderCartButton(true)}
          <AppButton
            component={NavLink}
            to={brandHref}
            onClick={() => setDrawerOpen(false)}
            variant="outlined"
            startIcon={<StorefrontRoundedIcon fontSize="small" />}
            fullWidth
          >{t("واجهة المتجر")}</AppButton>
          <AppButton
            variant="text"
            appearance="ghost"
            startIcon={<LogoutRoundedIcon fontSize="small" />}
            onClick={handleLogout}
            loading={logoutMutation.isPending}
            loadingLabel={t("جارٍ تسجيل الخروج...")}
            fullWidth
          >{t("تسجيل الخروج")}</AppButton>
        </Stack>
      </Box>
    );
  };

  const renderGuestButtons = (drawer = false) => (
    activeStoreSlug ? (
      <>
      {drawer ? renderCartButton(true) : null}
      <AppButton
        component={NavLink}
        to={loginPath}
        state={storeCustomerAuthState}
        onClick={drawer ? () => setDrawerOpen(false) : undefined}
        variant={drawer ? "outlined" : "text"}
        appearance={drawer ? "secondary" : "ghost"}
        fullWidth={drawer}
      >{t("تسجيل الدخول")}</AppButton>
      <AppButton
        component={NavLink}
        to={registerPath}
        state={storeCustomerAuthState}
        onClick={drawer ? () => setDrawerOpen(false) : undefined}
        variant="contained"
        fullWidth={drawer}
      >{t("إنشاء حساب")}</AppButton>
      </>
    ) : null
  );

  const renderPlatformButtons = (drawer = false) => (
    <>
      <AppButton
        component={NavLink}
        to={dashboardPath}
        onClick={drawer ? () => setDrawerOpen(false) : undefined}
        variant="contained"
        startIcon={<DashboardRoundedIcon fontSize="small" />}
        fullWidth={drawer}
      >
        {dashboardLabel}
      </AppButton>
      <AppButton
        variant={drawer ? "outlined" : "text"}
        appearance={drawer ? "secondary" : "ghost"}
        startIcon={<LogoutRoundedIcon fontSize="small" />}
        onClick={handleLogout}
        loading={logoutMutation.isPending}
        loadingLabel={t("جارٍ تسجيل الخروج...")}
        fullWidth={drawer}
      >{t("تسجيل الخروج")}</AppButton>
    </>
  );

  const renderOwnerDashboardButtons = (drawer = false) => (
    <AppButton
      variant={drawer ? "outlined" : "text"}
      appearance={drawer ? "secondary" : "ghost"}
      startIcon={<LogoutRoundedIcon fontSize="small" />}
      onClick={handleLogout}
      loading={logoutMutation.isPending}
      loadingLabel={t("جاري تسجيل الخروج...")}
      fullWidth={drawer}
    >{t("تسجيل الخروج")}</AppButton>
  );

  const renderStoreRegisterButton = (drawer = false) => {
    if (!shouldShowStoreRegisterLink) {
      return null;
    }

    return (
      <AppButton
        component={NavLink}
        to="/storeRegister"
        onClick={drawer ? () => setDrawerOpen(false) : undefined}
        variant={drawer ? "contained" : "outlined"}
        startIcon={<StorefrontRoundedIcon fontSize="small" />}
        fullWidth={drawer}
      >{t("أنشئ متجرك")}</AppButton>
    );
  };

  const renderDesktopActions = () => {
    if (isOwnerPreview) {
      return renderPlatformButtons();
    }

    if (isStoreCustomerSignedIn) {
      return renderStoreCustomerProfileMenu();
    }

    if (isScopedOwnerDashboard) {
      return renderOwnerDashboardButtons();
    }

    if (shouldTreatPlatformUserAsGuestOnStorefront) {
      return renderGuestButtons();
    }

    if (isPlatformAuthenticated) {
      return canShowPlatformDashboardButton
        ? renderPlatformButtons()
        : renderOwnerDashboardButtons();
    }

    return renderGuestButtons();
  };

  const renderDrawerAccountSection = () => {
    const contactButton = (
      <ContactDeveloperButton
        message={t("مرحبًا، أحتاج مساعدة بخصوص المتجر")}
        label={t("الدعم")}
        variant="outlined"
        fullWidth
        onClick={() => setDrawerOpen(false)}
      />
    );

    if (isOwnerPreview) {
      return (
        <>
          {contactButton}
          {renderPlatformButtons(true)}
        </>
      );
    }

    if (isStoreCustomerSignedIn) {
      return (
        <Stack spacing={1.25}>
          {contactButton}
          {renderStoreCustomerDrawerPanel()}
        </Stack>
      );
    }

    if (isScopedOwnerDashboard) {
      return (
        <>
          {contactButton}
          {renderOwnerDashboardButtons(true)}
        </>
      );
    }

    if (shouldTreatPlatformUserAsGuestOnStorefront) {
      return (
        <>
          {contactButton}
          {renderGuestButtons(true)}
        </>
      );
    }

    if (isPlatformAuthenticated) {
      return (
        <>
          {contactButton}
          {canShowPlatformDashboardButton
            ? renderPlatformButtons(true)
            : renderOwnerDashboardButtons(true)}
        </>
      );
    }

    return (
      <>
        {contactButton}
        {renderGuestButtons(true)}
      </>
    );
  };

  const renderPreferences = () => (
    <>
      <OwnerLanguageMenu />
      <StorefrontLanguageMenu />
      {!shouldHideThemeToggle ? (
        <ThemeToggleButton variant={variant} onSelect={setVariant} options={themeOptions} />
      ) : null}
    </>
  );

  return (
    <>
    {appNavbar ? (
      <Box component="nav" aria-label={t("التنقل الرئيسي")} className={activeStore?.isCatalog ? "app-navbar app-navbar--catalog" : "app-navbar"}>
        <IconButton component={NavLink} to={brandHref} end className="app-navbar__action" aria-label={copy.home}>
          <HomeRoundedIcon fontSize="small" />
          <span className="app-navbar__label">{copy.home}</span>
        </IconButton>
        {isAlaaStore(activeStore) ? <>
          <IconButton component={NavLink} to={buildStorePreviewPath(buildStorefrontPath(activeStoreSlug, "/products"))} className="app-navbar__action" aria-label="المتجر">
            <GridViewRoundedIcon fontSize="small" /><span className="app-navbar__label">المتجر</span>
          </IconButton>
          <IconButton component={NavLink} to={`${brandHref}#alaa-author`} className="app-navbar__action" aria-label="أقلام">
            <EditOutlinedIcon fontSize="small" /><span className="app-navbar__label">أقلام</span>
          </IconButton>
        </> : <StoreFavoritesButton storeSlug={activeStoreSlug} appNavbar />}
        {renderCartButton()}
        {!isAlaaStore(activeStore) && <IconButton component={NavLink} to={buildStorePreviewPath(buildStorefrontPath(activeStoreSlug, "/products"))}
          className="app-navbar__action" aria-label={copy.products}>
          <GridViewRoundedIcon fontSize="small" />
          <span className="app-navbar__label">{copy.products}</span>
        </IconButton>}
        <IconButton className="app-navbar__action" aria-label={isAlaaStore(activeStore) ? "حسابي" : t("فتح القائمة")}
          aria-expanded={drawerOpen} aria-controls={drawerOpen ? "store-navigation-drawer" : undefined}
          onClick={() => setDrawerOpen(true)}>
          {isAlaaStore(activeStore) ? <PersonRoundedIcon fontSize="small" /> : <MenuRoundedIcon fontSize="small" />}
          <span className="app-navbar__label">{isAlaaStore(activeStore) ? "حسابي" : t("المزيد")}</span>
        </IconButton>
      </Box>
    ) : (
    <AppBar position="sticky" component="header" className={activeStoreSlug?.toLowerCase() === "bilsan-design" ? "store-navbar store-navbar--bilsan" : "store-navbar"}>
      {activeStoreSlug?.toLowerCase() === "bilsan-design" && <div className="store-navbar__bilsan-ribbon">بيت أجمل يبدأ من التفاصيل</div>}
      <Toolbar className="store-navbar__toolbar" disableGutters>
        <Box component={NavLink} to={brandHref} className="store-navbar__brand">
          {renderBrandVisual()}

          <Box className="store-navbar__brand-text">
            {brandEyebrow ? (
              <Typography variant="overline" className="store-navbar__eyebrow">
                {brandEyebrow}
              </Typography>
            ) : null}
            <Typography component="span" className="store-navbar__brand-name">
              {resolvedDisplayBrandName}
            </Typography>
          </Box>
        </Box>

        {!isCompactHeader && navItems.length ? (
          <Box
            component="nav"
            className="store-navbar__nav"
            aria-label={t("التنقل الرئيسي")}
          >
            <NavLinks items={navItems} resolveTo={buildStorePreviewPath} />
          </Box>
        ) : (
          <Box className="store-navbar__spacer" />
        )}

        <Box className="store-navbar__actions">
          {!isCompactHeader ? renderPreferences() : null}
          {renderCartButton()}
          {activeStoreSlug && <StoreFavoritesButton storeSlug={activeStoreSlug} />}
          {!isCompactHeader ? (
            <ContactDeveloperButton
              message={t("مرحبًا، أحتاج مساعدة بخصوص المتجر")}
              label={t("الدعم")}
              variant="text"
              className="store-navbar__support-button"
            />
          ) : null}

          {!isCompactHeader ? renderStoreRegisterButton() : null}

          {!isCompactHeader ? (
            <Stack
              direction="row"
              spacing={1}
              className="store-navbar__auth-wrap"
            >
              {renderDesktopActions()}
            </Stack>
          ) : (
            <IconButton
              className="store-navbar__icon-button"
              aria-label={t("فتح القائمة")}
              aria-expanded={drawerOpen}
              aria-controls={drawerOpen ? "store-navigation-drawer" : undefined}
              onClick={() => setDrawerOpen(true)}
            >
              <MenuRoundedIcon />
            </IconButton>
          )}
        </Box>
      </Toolbar>
    </AppBar>
    )}

      <Drawer
        anchor="right"
        open={(appNavbar || isCompactHeader) && drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ id: "store-navigation-drawer", className: "store-navbar__drawer", dir, lang: locale }}
      >
        <Box className="store-navbar__drawer-head">
          <Box className="store-navbar__drawer-brand">
            {renderBrandVisual(true)}
            <Box>
              <Typography variant="subtitle2">{resolvedDisplayBrandName}</Typography>
            </Box>
          </Box>

          <Box className="store-navbar__drawer-head-actions">
            <IconButton
              className="store-navbar__icon-button"
              onClick={() => setDrawerOpen(false)}
              aria-label={t("إغلاق القائمة")}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Box>
        </Box>

        {appNavbar ? (
          <Box className="app-navbar__drawer-settings">
            {storefrontLanguage.canSwitchLanguage && (
              <Box className="app-navbar__drawer-setting">
                <Typography variant="body2">{copy.language}</Typography>
                <StorefrontLanguageMenu />
              </Box>
            )}
            <Box className="app-navbar__drawer-setting">
              <Typography variant="body2">{t("الثيمات")}</Typography>
              <ThemeToggleButton variant={variant} onSelect={setVariant} options={themeOptions} />
            </Box>
          </Box>
        ) : isCompactHeader ? (
          <Box className="store-navbar__drawer-preferences">
            {renderPreferences()}
          </Box>
        ) : null}

        {navItems.length ? <Box className="store-navbar__drawer-section">
          <Typography variant="overline" className="storefront-eyebrow">{t("التنقل")}</Typography>
          <Box className="store-navbar__drawer-links">
            <NavLinks
              items={navItems}
              drawer
              resolveTo={buildStorePreviewPath}
              onNavigate={() => setDrawerOpen(false)}
            />
          </Box>
        </Box> : null}

        <Box className="store-navbar__drawer-section">
          <Typography variant="overline" className="storefront-eyebrow">{t("الحساب")}</Typography>
          <Stack spacing={1.25}>
            {renderStoreRegisterButton(true)}
            {renderDrawerAccountSection()}
          </Stack>
        </Box>
      </Drawer>
    </>
  );
}

