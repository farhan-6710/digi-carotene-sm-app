import { expect, test } from "vitest";

import { getChatLink, getLinkedMessageId } from "@/utils/chat/chatLink";

test("a chat opens at its message, in the portal of the person who reads it", () => {
  const task = { kind: "task", about_id: "t1", message_id: "m1" };
  const project = { kind: "project", about_id: "p1", message_id: "m2" };
  expect(getChatLink(task, false)).toMatch(/^\/team-portal\/.*t1#chat-m1$/);
  expect(getChatLink(project, false)).toMatch(/^\/team-portal\/.*p1#chat-m2$/);
  expect(getChatLink(task, true)).toMatch(/^\/client-portal\/.*t1#chat-m1$/);
  expect(getChatLink(project, true)).toMatch(/^\/client-portal\/.*p1#chat-m2$/);
});

test("the message is read from the address, and another # is none", () => {
  expect(getLinkedMessageId("#chat-m1")).toBe("m1");
  expect(getLinkedMessageId("#subtasks")).toBeNull();
  expect(getLinkedMessageId("")).toBeNull();
  // Would break the search for the message on the page
  expect(getLinkedMessageId('#chat-"]')).toBeNull();
});
