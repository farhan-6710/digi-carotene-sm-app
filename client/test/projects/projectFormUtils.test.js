import { describe, expect, test } from "vitest";

import { toDevProjectData, toDevProjectForm } from "@/utils/projects/devProjectFormUtils";
import { toOtherProjectData, toOtherProjectForm } from "@/utils/projects/otherProjectFormUtils";
import {
  hasRequiredProjectFields,
  toProjectData,
  toProjectForm,
  toSocialsData,
  toSocialsForm,
  withManager,
} from "@/utils/projects/projectFormUtils";

describe("hasRequiredProjectFields", () => {
  test("is true when name, client and manager are set", () => {
    expect(hasRequiredProjectFields({ projectName: " Site ", clientId: "c1", managerId: "m1" })).toBe(true);
  });

  test("is false for a blank name or a missing client or manager", () => {
    expect(hasRequiredProjectFields({ projectName: "  ", clientId: "c1", managerId: "m1" })).toBe(false);
    expect(hasRequiredProjectFields({ projectName: "Site", clientId: "", managerId: "m1" })).toBe(false);
    expect(hasRequiredProjectFields({ projectName: "Site", clientId: "c1", managerId: "" })).toBe(false);
  });
});

describe("withManager", () => {
  test("sets the manager and drops them from team members without mutating input", () => {
    const form = { managerId: "", teamMemberIds: ["a", "b"], projectName: "Site" };
    expect(withManager(form, "a")).toEqual({ managerId: "a", teamMemberIds: ["b"], projectName: "Site" });
    expect(form.teamMemberIds).toEqual(["a", "b"]);
  });
});

describe("a social media project", () => {
  const project = {
    project_name: "Campaign",
    client_id: "c1",
    manager_id: "m1",
    team_member_ids: ["a", "b"],
    socials: { facebook: "facebook.com/x", instagram: "", linkedin: "", youtube: "", google: "" },
    start_date: "2026-01-02",
    eta_date: null,
    committed_single_posts: 1,
    committed_carousels: 2,
    committed_reels: 3,
    committed_stories: 4,
    committed_videos: 5,
    is_active: false,
  };

  test("saves the same values when nothing was changed", () => {
    expect(toProjectData(toProjectForm(project))).toEqual(project);
  });

  test("starts new with no dates, counts of 0 and active", () => {
    const data = toProjectData(toProjectForm(null));
    expect(data).toMatchObject({ start_date: null, eta_date: null, committed_reels: 0, is_active: true });
    expect(data.team_member_ids).toEqual([]);
  });

  test("an empty count is 0, and a wrong one goes to the server as it is, which refuses it", () => {
    const form = { ...toProjectForm(null), committedReels: "", committedVideos: "-2", committedStories: "1.5" };
    expect(toProjectData(form)).toMatchObject({ committed_reels: 0, committed_videos: -2, committed_stories: 1.5 });
  });

  test("editing only the social links sends only the social links", () => {
    expect(toSocialsData(toSocialsForm(project))).toEqual(project.socials);
  });
});

describe("a development project", () => {
  test("starts new as active and saves its links and status", () => {
    const form = { ...toDevProjectForm(null), repoUrl: "github.com/x", status: "completed" };
    expect(toDevProjectForm(null).status).toBe("active");
    expect(toDevProjectData(form)).toMatchObject({ repo_url: "github.com/x", status: "completed", eta_date: null });
  });
});

describe("an other project", () => {
  test("keeps its description and whether it is active", () => {
    const form = toOtherProjectForm({ project_name: "Shoot", description: "Two days", is_active: false });
    expect(toOtherProjectData(form)).toMatchObject({ description: "Two days", is_active: false });
  });
});
