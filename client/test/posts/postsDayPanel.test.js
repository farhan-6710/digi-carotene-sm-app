import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test, vi } from "vitest";

import { PostsDayPanel } from "@/components/posts-calendar/PostsDayPanel";

const access = vi.hoisted(() => ({ canCreate: true }));
vi.mock("@/hooks/shared/usePermission", () => ({ usePermission: () => ({ can: () => access.canCreate }) }));

const makePost = (id) => ({ id, status: "scheduled", post_type: "reel", to_be_posted_date: "2030-12-23", to_be_posted_time: "10:00 AM" });

function show({ canCreate = true, ...props }) {
  access.canCreate = canCreate;
  const panel = createElement(PostsDayPanel, { day: new Date(2030, 11, 23), posts: [], isLoading: false, ...props });
  return renderToStaticMarkup(createElement(MemoryRouter, null, panel));
}

test("a day that loads does not say that nothing is planned", () => {
  const html = show({ isLoading: true });
  expect(html).toContain("Loading…");
  expect(html).not.toContain("Nothing planned");
  expect(html).not.toContain("Add a post for this day");
});

test("a day without posts says what to do next", () => {
  expect(show({})).toContain("Nothing planned");
  expect(show({})).toContain("Add a post for this day, or pick another day.");
  expect(show({ canCreate: false })).toContain("Pick another day to see its posts.");
});

test("a day with posts counts and lists them", () => {
  expect(show({ posts: [makePost("a")] })).toContain("1 post ·");
  const html = show({ posts: [makePost("a"), makePost("b")] });
  expect(html).toContain("2 posts ·");
  expect(html).toContain("Open day");
  expect(html.match(/<li>/g)).toHaveLength(2);
});
