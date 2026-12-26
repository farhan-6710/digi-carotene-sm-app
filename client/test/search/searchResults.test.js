import { expect, test } from "vitest";

import { cleanSearchTerm, findPages, toSearchResults } from "@/utils/search/searchResults";

const PAGES = [
  { label: "Dashboard", to: "/dashboard", words: "home today" },
  { label: "Client report (PDF)", to: "/report" },
];
const FOUND = {
  tasks: [
    { id: "1", key: "DC-12", title: "Banner", status: "todo" },
    { id: "2", key: "DC-1", title: "Reel", status: "done" },
  ],
  people: [{ id: "m", member_name: "Asha" }],
  projects: [{ id: "p", kind: "dev", project_name: "Site" }],
  clients: [{ id: "c", client_name: "Cafe" }],
  leads: [{ id: "l", name: "Ravi", company: null }],
};
const addresses = (allowed) =>
  toSearchResults(FOUND, "dc-1", (permission) => allowed.includes(permission)).map((result) => result.to);

test("a page is found by any words of its name or its old name", () => {
  expect(findPages(PAGES, "home").map((page) => page.label)).toEqual(["Dashboard"]);
  expect(findPages(PAGES, "today").map((page) => page.label)).toEqual(["Dashboard"]);
  expect(findPages(PAGES, "PDF client").map((page) => page.label)).toEqual(["Client report (PDF)"]);
  expect(findPages(PAGES, "port")).toHaveLength(0);
  expect(findPages(PAGES, "")).toHaveLength(2);
});

test("the task with exactly the typed key comes first", () => {
  expect(addresses(["tasks.read"])[0]).toBe("/team-portal/tasks?task=DC-1");
});

test("each result opens its own page", () => {
  expect(addresses(["tasks.read", "projects.read", "clients.read", "leads.read"]).slice(2)).toEqual([
    "/team-portal/tasks/all?assignee=m",
    "/team-portal/projects/development/p",
    "/team-portal/clients/c",
    "/team-portal/leads/l",
  ]);
});

test("without the permission a project opens its tasks, and clients and leads are left out", () => {
  expect(addresses(["tasks.read"]).slice(2)).toEqual(["/team-portal/tasks/all?assignee=m", "/team-portal/tasks/all?project=dev%3Ap"]);
});

test("a result never opens a closed page: without tasks only the project is left, without both nothing", () => {
  expect(addresses(["projects.read"])).toEqual(["/team-portal/projects/development/p"]);
  expect(addresses([])).toEqual([]);
});

test("characters with a meaning in the database are taken out of the text", () => {
  expect(cleanSearchTerm(" a%b, (c)\\ ")).toBe("a b c");
});
