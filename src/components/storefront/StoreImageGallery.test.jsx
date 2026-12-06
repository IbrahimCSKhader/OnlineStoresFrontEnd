import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreImageGallery from "./StoreImageGallery.jsx";
import { storeGalleryImages } from "./storeGalleryImages.js";

it("starts Bilsan with five photos and hides after the owner removes all", () => {
  const store = { slug: "bilsan-design", appearance: { sections: {} } };
  expect(storeGalleryImages(store)).toHaveLength(5);
  const view = render(<StoreImageGallery store={store} language="E" />);
  expect(screen.getByRole("region", { name: "From our store" }).querySelectorAll("img")).toHaveLength(1);
  view.rerender(<StoreImageGallery store={{ ...store, appearance: { sections: { carouselConfigured: true, carouselImages: [] } } }} language="E" />);
  expect(view.container).toBeEmptyDOMElement();
  expect(storeGalleryImages({ slug: "another-shop", appearance: { sections: {} } })).toEqual([]);
});

it("changes one image every three seconds and lets visitors pause or choose a slide", () => {
  const store = { slug: "shop", appearance: { sections: { carouselImages: ["/one.jpg", "/two.jpg"] } } };
  vi.useFakeTimers();
  try {
    render(<StoreImageGallery store={store} language="E" />);
    expect(screen.getByTestId("gallery-active-image").getAttribute("src")).toContain("one.jpg");
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByTestId("gallery-active-image").getAttribute("src")).toContain("two.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByTestId("gallery-active-image").getAttribute("src")).toContain("two.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Show image 1" }));
    expect(screen.getByTestId("gallery-active-image").getAttribute("src")).toContain("one.jpg");
  } finally { vi.useRealTimers(); }
});
