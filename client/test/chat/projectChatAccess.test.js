import { describe, expect, test } from "vitest";

import { canUseProjectChat, getProjectChatPeople } from "@/utils/chat/projectChatAccess";

const project = {
  client_id: "client",
  manager_id: "manager",
  team_member_ids: ["editor"],
  team_members: { id: "manager", member_name: "Meera" },
  clients: { id: "client", client_name: "Bloom" },
};
const nobody = { project, teamMemberId: null, clientId: null, teamRole: null };

describe("canUseProjectChat", () => {
  test("lets in the client, admins, the manager and the people who work on the project", () => {
    expect(canUseProjectChat({ ...nobody, clientId: "client" })).toBe(true);
    expect(canUseProjectChat({ ...nobody, teamMemberId: "boss", teamRole: "admin" })).toBe(true);
    expect(canUseProjectChat({ ...nobody, teamMemberId: "manager", teamRole: "manager" })).toBe(true);
    expect(canUseProjectChat({ ...nobody, teamMemberId: "editor", teamRole: "editor" })).toBe(true);
  });

  test("keeps out other clients, other team members and other managers", () => {
    expect(canUseProjectChat({ ...nobody, clientId: "other" })).toBe(false);
    expect(canUseProjectChat({ ...nobody, teamMemberId: "other", teamRole: "editor" })).toBe(false);
    expect(canUseProjectChat({ ...nobody, teamMemberId: "other", teamRole: "manager" })).toBe(false);
    expect(canUseProjectChat(nobody)).toBe(false);
  });
});

describe("getProjectChatPeople", () => {
  const teamMembers = [
    { id: "editor", member_name: "Zoya" },
    { id: "manager", member_name: "Meera" },
  ];

  test("gives the manager, team and client once each, by name, without the reader", () => {
    const names = (readerId) =>
      getProjectChatPeople({ project, teamMembers, readerId }).map((person) => [person.member_name, person.kind]);
    expect(names("editor")).toEqual([["Bloom", "client"], ["Meera", "team"]]);
    expect(names("client")).toEqual([["Meera", "team"], ["Zoya", "team"]]);
  });

  test("leaves out a manager or client that is missing", () => {
    const alone = { ...project, team_members: null, clients: null };
    expect(getProjectChatPeople({ project: alone, teamMembers: [], readerId: "me" })).toEqual([]);
  });
});
