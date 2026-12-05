import { expect, it } from "vitest";
import storeLocationsLabel from "./storeLocationsLabel.js";

it("uses the requested branch title only for Jubeh", () => {
  expect(storeLocationsLabel("jubeh-office-furniture", "A")).toBe("عناوين ومواقع فروعنا");
  expect(storeLocationsLabel("jubeh-office-furniture", "E")).toBe("Our branch addresses and locations");
  expect(storeLocationsLabel("another-store", "A")).toBe("المواقع");
});
