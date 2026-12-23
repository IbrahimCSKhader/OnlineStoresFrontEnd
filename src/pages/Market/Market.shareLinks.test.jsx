import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import Market from "./Market.jsx";
import { buildShareableStorefrontPath } from "../../utils/customDomain.js";

vi.mock("../../hooks/stores/useStores.js", () => ({
  default: () => ({ data: [], isLoading: false, error: null }),
}));

it("opens a shared store through its preview route", async () => {
  const link = buildShareableStorefrontPath("velmora-kids");
  expect(link).toBe("/market/velmora-kids");
  render(<MemoryRouter initialEntries={[link]}><Routes>
    <Route path="/market" element={<Market />} />
    <Route path="/market/:slug" element={<p>Velmora storefront</p>} />
  </Routes></MemoryRouter>);
  expect(await screen.findByText("Velmora storefront")).toBeInTheDocument();
});

it("opens a shared product through its store preview route", async () => {
  const id = "d274b86e-335b-4fc5-a353-9cdfbbcda070";
  const link = buildShareableStorefrontPath("velmora-kids", id);
  expect(link).toBe(`/market/velmora-kids/product/${id}`);
  render(<MemoryRouter initialEntries={[link]}><Routes>
    <Route path="/market" element={<Market />} />
    <Route path="/market/:slug/product/:productId" element={<p>Product storefront</p>} />
  </Routes></MemoryRouter>);
  expect(await screen.findByText("Product storefront")).toBeInTheDocument();
});
