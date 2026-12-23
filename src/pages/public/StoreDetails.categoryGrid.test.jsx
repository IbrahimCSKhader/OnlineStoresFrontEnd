import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import StoreDetails from "./StoreDetails.jsx";
const state = vi.hoisted(() => ({ template: "C", slug: "demo", products: [], categories: Array.from({ length: 13 }, (_, i) => ({ id: `brand-${i}`, name: `Brand ${i}`, imageUrl: `/brand-${i}.jpg` })) }));
vi.mock("../../hooks/stores/useStoreBySlug.js", () => ({ default: () => ({ data: { id: "s", slug: state.slug, name: "Demo", description: "Author books", storeStory: "Author story", themeTemplate: state.template } }) }));
vi.mock("../../hooks/stores/useOwnerStorePreview.js", () => ({ default: () => ({ isOwnerPreview: true, previewSearch: "?preview=1", buildStorePreviewPath: x => `${x}?preview=1` }) }));
vi.mock("../../hooks/storefront/useStorefrontLanguage.js", () => ({ default: () => ({ t: x => x, language: "A" }) }));
vi.mock("../../hooks/categories/useCategories.js", () => ({ default: () => ({ data: state.categories }) }));
vi.mock("../../hooks/products/useStorefrontCatalogProducts.js", () => ({ default: () => ({ data: state.products }) }));
vi.mock("../../hooks/products/useFeaturedProducts.js", () => ({ default: () => ({ data: [] }) }));
vi.mock("../../hooks/products/useHighlightProducts.js", () => ({ default: () => ({ data: [] }) }));
vi.mock("../../hooks/offers/useOffers.js", () => ({ default: () => ({ data: [] }) }));
vi.mock("../../hooks/cart/useAddToCart.js", () => ({ default: () => ({}) }));
vi.mock("../../components/store/StoreStatistics.jsx", () => ({ default: () => null }));
vi.mock("../../components/offers/PremiumOffer.jsx", () => ({ default: () => null }));
vi.mock("../../components/offers/StoreOffers.jsx", () => ({ default: () => null }));
vi.mock("../../theme/useStoreBranding.js", () => ({ default: () => {} }));
afterEach(() => { cleanup(); state.slug = "demo"; state.products = []; });
const show = () => render(<MemoryRouter initialEntries={["/market/demo"]}><Routes>
  <Route path="/market/:slug" element={<StoreDetails />} />
  <Route path="/market/:slug/category/:categoryId" element={<p>Category products</p>} />
</Routes></MemoryRouter>);
it("shows every category as a linked tile, preserving preview navigation", () => {
  state.template = "C";
  const { container } = show();
  const categories = container.querySelector(".page-store-details__categories-grid");
  const toggle = screen.getByRole("button", { name: "عرض كل التصنيفات" });
  expect(categories).toHaveClass("page-store-details__categories-grid--carousel");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(container.querySelectorAll(".page-store-details__category-card")).toHaveLength(13);
  expect(container.querySelectorAll(".page-store-details__category-tile-image")).toHaveLength(13);
  expect(screen.queryByText("جميع المنتجات")).toBeNull();
  fireEvent.click(toggle);
  expect(categories).toHaveClass("page-store-details__categories-grid--expanded");
  expect(screen.getByRole("button", { name: "عرض أقل" })).toHaveAttribute("aria-expanded", "true");
  expect(container.querySelectorAll(".page-store-details__category-card")).toHaveLength(13);
  fireEvent.click(screen.getByRole("link", { name: "Brand 12" }));
  expect(screen.getByText("Category products")).toBeVisible();
});
it("retains the existing storefront for other templates", () => {
  state.template = "N";
  const { container } = show();
  expect(container.querySelectorAll(".page-store-details__category-card")).toHaveLength(13);
  expect(screen.getByText("جميع المنتجات")).toBeVisible();
});

it("renders the library layout from the saved template while keeping the catalog", () => {
  state.template = "K";
  const { container } = show();
  expect(container.querySelector(".page-store-details--library")).not.toBeNull();
  expect(screen.getByText("Author story")).toBeVisible();
  expect(container.querySelector(".page-store-details__categories-grid--carousel")).not.toBeNull();
  expect(screen.getByRole("button", { name: "عرض كل التصنيفات" })).toBeVisible();
  expect(screen.getByText("إصدارات المكتبة")).toBeVisible();
  expect(container.querySelector(".page-store-details__featured")).toBeNull();
});

it("limits the custom Alaa hero to her store and keeps other libraries unchanged", () => {
 state.slug = "alaa-rob";
 state.template = "A";
 state.products = [{ id: "65142967-ef8f-4799-a391-50d36cd1f216", name: "لا سلطة لي على قلبي", thumbnailUrl: "https://example.com/book.jpg", status: 1 }];
 const { container } = show();
 expect(container.querySelector(".alaa-hero")).not.toBeNull();
 expect(screen.getByRole("heading", { name: "مكتبة الاء روب" })).toBeVisible();
 expect([...container.querySelectorAll(".alaa-hero__books img")].map(image => image.getAttribute("src"))).toEqual([
   "/store-branding/alaa-rob/if-i-left-something.png",
   "/store-branding/alaa-rob/when-your-hand-let-me-down.png",
   "/store-branding/alaa-rob/loved-you-in-a-life.png",
   "https://example.com/book.jpg",
 ]);
 expect(screen.getByRole("link", { name: "لا سلطة لي على قلبي" })).toHaveAttribute("href", "/market/alaa-rob/product/65142967-ef8f-4799-a391-50d36cd1f216?preview=1");
 expect(container.querySelector(".alaa-hero__book--small")).not.toBeNull();
 expect(container.querySelector(".alaa-hero__copy")).toBeNull();
 expect(container.querySelector(".alaa-promos")).toBeNull();
 expect(container.querySelector(".page-store-details--library")).toBeNull();
 expect(container.querySelector("#alaa-author")).not.toBeNull();
 expect(container.querySelector("#store-catalog")).not.toBeNull();
});

it("shows Veloura's identity and honest empty catalog without empty promotional sections", () => {
 state.slug = "veloura-luxe";
 state.template = "Y";
 const { container } = show();
 expect(screen.getByRole("heading", { name: /أناقتكِ،\s*بطريقتكِ\./ })).toBeVisible();
 expect(screen.getByRole("link", { name: "اكتشفي التشكيلة" })).toHaveAttribute("href", "/market/veloura-luxe/products?preview=1");
 expect(screen.getByRole("link", { name: "تواصلي معنا" })).toHaveAttribute("href", "https://wa.me/972525236633");
 expect(screen.getByText("تشكيلتنا قيد التجهيز")).toBeVisible();
 expect(container.querySelector(".page-store-details__featured")).toBeNull();
 expect(container.querySelector(".alaa-hero")).toBeNull();
});
