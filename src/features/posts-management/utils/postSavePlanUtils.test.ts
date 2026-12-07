import { describe, expect, test } from "bun:test";

import type { PostFormValues } from "@/features/posts-management/types/postForm";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import { draftDaysSavedToast, planPostSaves } from "@/features/posts-management/utils/postSavePlanUtils";

const project = { id: "p1", project_name: "Acme" } as ProjectListItem;
const values: PostFormValues = {
  projectId: "p1",
  projectName: "Acme",
  postTitle: " Launch ",
  postType: "reel",
  socials: [],
  postLinks: {},
  toBePostedOn: { year: 2099, month: 1, day: 5, time: "10:00 AM" },
  postedOn: null,
  clientStatus: "editing",
};
const context = { projects: [project], teamRole: "sm_executive" as const, teamMemberId: "m1", isEditing: false };

describe("planPostSaves", () => {
  test("creates a future post directly on a known project", () => {
    const plan = planPostSaves([values], context);
    expect(plan.ok && plan.value[0]).toMatchObject({ needsApproval: false, payload: { projectId: "p1", postTitle: "Launch" } });
  });

  test("an executive's backdated new post needs approval, an edit does not", () => {
    const past = { ...values, toBePostedOn: { year: 2000, month: 1, day: 5, time: "10:00 AM" } };
    expect(planPostSaves([past], context)).toMatchObject({ ok: true, value: [{ needsApproval: true }] });
    expect(planPostSaves([past], { ...context, isEditing: true })).toMatchObject({ ok: true, value: [{ needsApproval: false }] });
  });

  test("fails without projects or with an unknown project", () => {
    expect(planPostSaves([values], { ...context, projects: [] })).toEqual({ ok: false, error: "Create a project before adding posts." });
    expect(planPostSaves([{ ...values, projectId: "x" }], context).ok).toBe(false);
  });
});

describe("draftDaysSavedToast", () => {
  test("describes created, requested and mixed saves", () => {
    expect(draftDaysSavedToast(2, 0)).toEqual({ type: "success", message: "2 posts added successfully." });
    expect(draftDaysSavedToast(0, 1).type).toBe("info");
    expect(draftDaysSavedToast(1, 2).message).toBe("Added 1 post; 2 need approval.");
  });
});
