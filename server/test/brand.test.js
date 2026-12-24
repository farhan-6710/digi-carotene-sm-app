import { expect, test } from "vitest";

import { BRAND } from "../../client/brand_manifest.js";
import { ASSISTANT_NAME, BRAND_NAME, SITE_HOST } from "../lib/brand.js";

test("the server has the same names as the brand manifest of the client", () => {
  expect(BRAND_NAME).toBe(BRAND.name);
  expect(ASSISTANT_NAME).toBe(BRAND.assistant.name);
  expect(SITE_HOST).toBe(BRAND.domain);
});
