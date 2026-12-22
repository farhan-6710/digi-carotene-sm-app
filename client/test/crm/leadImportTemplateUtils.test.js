import { describe, expect, test } from "vitest";

import { leadImportTemplateHeaders } from "@/utils/crm/leadImportTemplateUtils";
import { autoMapHeaders } from "@/utils/crm/leadImportUtils";

describe("leadImportTemplateHeaders", () => {
  test("every template column auto-maps to a field", () => {
    const mapping = autoMapHeaders(leadImportTemplateHeaders());

    expect(Object.values(mapping).every((index) => index !== null)).toBe(true);
  });
});
