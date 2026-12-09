import { describe, expect, test } from "bun:test";

import type { AuditLogEntry } from "@/features/crm/types/types";
import { formatAuditEntry } from "@/features/crm/utils/auditLogUtils";

const helpers = { stageLabel: (stage: string) => stage, memberName: () => "Ravi" };

const entry = (field: string, old_value: string | null, new_value: string | null): AuditLogEntry => ({
  id: "a1",
  entity_type: "lead",
  entity_id: "l1",
  field,
  old_value,
  new_value,
  actor_id: null,
  created_at: "2026-12-09T10:00:00Z",
  actor: null,
});

describe("formatAuditEntry", () => {
  test("shows deal type changes with readable labels", () => {
    expect(formatAuditEntry(entry("deal_type", "retainer", "one_time"), helpers)).toBe(
      "Deal type: Monthly retainer → One-time project",
    );
  });

  test("shows a website being added", () => {
    expect(formatAuditEntry(entry("website", null, "noddy.in"), helpers)).toBe("Website: — → noddy.in");
  });
});
