import { describe, expect, test } from "vitest";

import { leadImportTemplateHeaders, autoMapHeaders } from "@/utils/leads/leadImportFile";

describe("leadImportTemplateHeaders", () => {
  test("every template column auto-maps to a field", () => {
    const mapping = autoMapHeaders(leadImportTemplateHeaders());

    expect(Object.values(mapping).every((index) => index !== null)).toBe(true);
  });
});
