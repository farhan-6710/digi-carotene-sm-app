import { describe, expect, test } from "bun:test";

import { leadImportTemplateHeaders } from "@/features/crm/utils/leadImportTemplateUtils";
import { autoMapHeaders } from "@/features/crm/utils/leadImportUtils";

describe("leadImportTemplateHeaders", () => {
  test("every template column auto-maps to a field", () => {
    const mapping = autoMapHeaders(leadImportTemplateHeaders());

    expect(Object.values(mapping).every((index) => index !== null)).toBe(true);
  });
});
