import { describe, expect, test } from "vitest";

import { toContentCopy, toContentData, toContentForm } from "@/utils/production-plans/contentFormUtils";

const content = {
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

describe("toContentData", () => {
  test("sends the edited details as typed, because the server trims them and saves blanks as null", () => {
    const form = { ...toContentForm(content), itemName: " Reel 2 ", script: "  ", socials: [] };
    const data = toContentData(form, { editingDetails: true, canEditShootCompleted: false });
    expect(data).toMatchObject({ item_name: " Reel 2 ", script: "  ", socials: [], shoot_notes: "Bring lights" });
  });

  test("leaves the details out when not editing but takes the new approval", () => {
    const form = { ...toContentForm(content), itemName: "Ignored", managerApproval: "approved" };
    expect(toContentData(form, { editingDetails: false, canEditShootCompleted: false })).toEqual({
      manager_approval: "approved",
      shoot_incharge_approval: "pending",
      client_approval: "pending",
    });
  });

  test("only changes shoot completed when the user may", () => {
    const form = { ...toContentForm(content), shootCompleted: true };
    expect(toContentData(form, { editingDetails: true, canEditShootCompleted: false })).not.toHaveProperty(
      "shoot_completed",
    );
    expect(toContentData(form, { editingDetails: false, canEditShootCompleted: true }).shoot_completed).toBe(true);
  });
});

test("a copy keeps the details, but not the approvals, shoot notes, completed or moved", () => {
  const moved = { ...content, manager_approval: "approved", shoot_completed: true, moved_to_post_id: "post1" };
  expect(toContentCopy(moved)).toEqual({
    item_name: "Reel 1 (copy)",
    shoot_date: "2026-12-10",
    context_description: null,
    content_pillar: "Brand story",
    script: null,
    reference_link: null,
    post_type: "reel",
    socials: ["Instagram"],
  });
});
