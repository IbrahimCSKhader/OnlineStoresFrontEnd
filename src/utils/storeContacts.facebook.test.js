import { expect, it } from "vitest";
import { buildStoreContactUrl, normalizeStoreContactUsername } from "./storeContacts.js";

it("keeps a Facebook profile ID link intact", () => {
  const account = "https://www.facebook.com/profile.php?id=61584302967241&mibextid=wwXIfr";
  expect(normalizeStoreContactUsername("Facebook", account)).toBe("profile.php?id=61584302967241");
  expect(buildStoreContactUrl("Facebook", account)).toBe("https://www.facebook.com/profile.php?id=61584302967241");
});
