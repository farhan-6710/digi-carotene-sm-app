import { expect, test } from "vitest";

import { toContentCopy, toContentData, toContentForm } from "@/utils/production-plans/contentFormUtils";

const content = {
  id: "c1",
  item_name: "Reel 1",
  shoot_date: "2026-12-10",
  context_description: null,
  content_pillar: "Brand story",
  script: null,
  reference_link: null,
  manager_approval: "approved",
  shoot_incharge_approval: "pending",
  client_approval: "pending",
  shoot_completed: true,
  shoot_notes: "Bring lights",
  post_type: "reel",
  socials: ["Instagram"],
  moved_to_post_id: "post1",
};

test("the details are sent as typed, because the server trims them and saves blanks as null", () => {
  const data = toContentData({ ...toContentForm(content), itemName: " Reel 2 ", script: "  ", socials: [] });
  expect(data).toMatchObject({ item_name: " Reel 2 ", script: "  ", socials: [], shoot_notes: "Bring lights" });
});

test("saving the form never touches an approval or shoot completed", () => {
  const names = Object.keys(toContentData(toContentForm(content)));
  expect(names.filter((name) => name.endsWith("_approval") || name === "shoot_completed")).toEqual([]);
});

test("new content starts empty, as a single post", () => {
  expect(toContentForm(null)).toMatchObject({ itemName: "", postType: "single_post", socials: [] });
});

test("a copy keeps the details, but not the approvals, shoot notes, completed or moved", () => {
  expect(toContentCopy(content)).toEqual({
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
