import { expect, test } from "vitest";

import { getChatLink } from "@/utils/chat/chatLink";

test("a chat opens in the portal of the person who reads it", () => {
  const task = { kind: "task", about_id: "t1" };
  const project = { kind: "project", about_id: "p1" };
  expect(getChatLink(task, false)).toMatch(/^\/team-portal\/.*t1$/);
  expect(getChatLink(project, false)).toMatch(/^\/team-portal\/.*p1$/);
  expect(getChatLink(task, true)).toMatch(/^\/client-portal\/.*t1$/);
  expect(getChatLink(project, true)).toMatch(/^\/client-portal\/.*p1$/);
});
