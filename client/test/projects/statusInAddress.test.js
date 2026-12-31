import { createElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test, vi } from "vitest";

import { ProjectsList } from "@/components/projects/ProjectsList";
import { DEV_PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/projects/projectStatus";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ClientsPage } from "@/pages/team/ClientsPage";
import { PromisedPostsPage } from "@/pages/team/PromisedPostsPage";
import { getDaysOfMonth } from "@/utils/projects/monthProgress";

// Each table only says which rows it got
const names = (rows) => rows.join(" ");
vi.mock("@/components/layout/PageLayout", () => ({ PageLayout: ({ children }) => children }));
vi.mock("@/hooks/shared/usePermission", () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock("@/components/shared/StatsCards", () => ({ StatsCards: () => null }));
vi.mock("@/components/projects/ProjectsTable", () => ({
  ProjectsTable: ({ projects }) => names(projects.map((project) => project.project_name)),
}));
vi.mock("@/components/projects/PromisedPostsTable", () => ({
  PromisedPostsTable: ({ rows }) => names(rows.map((row) => row.project.project_name)),
}));
vi.mock("@/components/clients/ClientsTable", () => ({
  ClientsTable: ({ title, clients }) => `${title}: ${names(clients.map((client) => client.client_name))}`,
}));

const PROJECTS = [
  { id: "1", project_name: "Running", is_active: true, start_date: "2026-01-01" },
  { id: "2", project_name: "Paused", is_active: false, start_date: "2026-01-01" },
];
const DEV_PROJECTS = [
  { id: "1", project_name: "Running", status: "active" },
  { id: "2", project_name: "Finished", status: "completed" },
];

function open(page, address) {
  const queryClient = new QueryClient();
  const { from, to } = getDaysOfMonth(new Date());
  queryClient.setQueryData(QUERY_KEYS.SM_PROJECTS, PROJECTS);
  queryClient.setQueryData(QUERY_KEYS.POSTS_LIST(from, to), []);
  queryClient.setQueryData(QUERY_KEYS.CLIENTS, [
    { id: "1", client_name: "Bloom", is_active: true },
    { id: "2", client_name: "Gone", is_active: false },
  ]);
  return renderToStaticMarkup(
    createElement(QueryClientProvider, { client: queryClient },
      createElement(MemoryRouter, { initialEntries: [address] }, page)),
  );
}
const list = (props) => createElement(ProjectsList, { projects: { data: PROJECTS }, ...props });
const devList = () => list({ projects: { data: DEV_PROJECTS }, statusOptions: DEV_PROJECT_STATUS_FILTER_OPTIONS });

test.each([
  ["/projects", "Running"],
  ["/projects?status=all", "Running Paused"],
  ["/projects?status=inactive", "Paused"],
  ["/projects?status=nonsense", "Running"],
  ["/projects?status=completed", "Running"], // only development projects can be completed
])("%s shows: %s", (address, shown) => {
  expect(open(list(), address)).toBe(shown);
  expect(open(createElement(PromisedPostsPage), address)).toBe(shown);
});

test("development projects can also be completed", () => {
  expect(open(devList(), "/projects/dev?status=completed")).toBe("Finished");
  expect(open(devList(), "/projects/dev?status=nonsense")).toBe("Running");
});

test.each([
  ["/clients", "Active clients: Bloom"],
  ["/clients?status=all", "All clients: Bloom Gone"],
  ["/clients?status=inactive", "Inactive clients: Gone"],
  ["/clients?status=nonsense", "Active clients: Bloom"],
])("%s shows: %s", (address, shown) => {
  expect(open(createElement(ClientsPage), address)).toBe(shown);
});
