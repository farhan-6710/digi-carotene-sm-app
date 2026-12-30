import { expect, test } from "vitest";

import { BRAND } from "../../client/brand_manifest.js";
import { ASSISTANT_NAME, BRAND_COLOR, SITE_HOST } from "../lib/brand.js";

test("the server has the same values as the brand manifest of the client", () => {
  expect(ASSISTANT_NAME).toBe(BRAND.assistant.name);
  expect(SITE_HOST).toBe(BRAND.domain);
  expect(BRAND_COLOR).toBe(BRAND.color);
});
