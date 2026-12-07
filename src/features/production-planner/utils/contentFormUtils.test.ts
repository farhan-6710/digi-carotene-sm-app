import { describe, expect, test } from "bun:test";

import type { ProductionPlanContent } from "@/features/production-planner/types/types";
import { buildContentPayload, contentToFormValues } from "@/features/production-planner/utils/contentFormUtils";

const content: ProductionPlanContent = {
  id: "c1",
  production_plan_id: "plan1",
  item_name: "Reel 1",
  shoot_date: "2026-12-10",
  context_description: null,
  content_pillar: "Brand story",
  script: null,
  reference_link: null,
  manager_approval: "pending",
  shoot_incharge_approval: "pending",
  client_approval: "pending",
  shoot_completed: false,
  shoot_notes: "Bring lights",
  post_type: "reel",
  socials: ["Instagram"],
  moved_to_post_id: null,
  created_at: "2026-12-01",
  updated_at: "2026-12-01",
};

describe("buildContentPayload", () => {
  test("sends trimmed edits, blanks as null", () => {
    const values = { ...contentToFormValues(content), itemName: " Reel 2 ", script: "  ", socials: [] };
    const payload = buildContentPayload(content, values, { editingDetails: true, canEditShootCompleted: false });
    expect(payload).toMatchObject({ itemName: "Reel 2", script: null, socials: null, shootNotes: "Bring lights" });
  });

  test("keeps saved details when not editing but takes the new approval", () => {
    const values = { ...contentToFormValues(content), itemName: "Ignored", managerApproval: "approved" as const };
    const payload = buildContentPayload(content, values, { editingDetails: false, canEditShootCompleted: false });
    expect(payload).toMatchObject({ itemName: "Reel 1", managerApproval: "approved" });
  });

  test("only changes shoot completed when the user may", () => {
    const values = { ...contentToFormValues(content), shootCompleted: true };
    expect(buildContentPayload(content, values, { editingDetails: false, canEditShootCompleted: false }).shootCompleted).toBe(false);
    expect(buildContentPayload(content, values, { editingDetails: false, canEditShootCompleted: true }).shootCompleted).toBe(true);
  });
});
