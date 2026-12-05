import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreImageGallery, { storeGalleryImages } from "./StoreImageGallery.jsx";

it("starts Bilsan with five photos and hides after the owner removes all", () => {
  const store = { slug: "bilsan-design", appearance: { sections: {} } };
  expect(storeGalleryImages(store)).toHaveLength(5);
  const view = render(<StoreImageGallery store={store} language="E" />);
  expect(screen.getByRole("region", { name: "From our store" }).querySelectorAll("img")).toHaveLength(10);
  view.rerender(<StoreImageGallery store={{ ...store, appearance: { sections: { carouselConfigured: true, carouselImages: [] } } }} language="E" />);
  expect(view.container).toBeEmptyDOMElement();
  expect(storeGalleryImages({ slug: "another-shop", appearance: { sections: {} } })).toEqual([]);
});
