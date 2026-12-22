import { DB } from "@/services/db";
import { DEV_PROJECT_TABLES } from "@/services/db/projectTables";
import { normalizeDevProjectRow, toDevProjectColumns } from "@/services/projects/devProjectMappers";
import { createProjectStore } from "@/services/projects/projectStoreService";

const store = createProjectStore({
  tables: DEV_PROJECT_TABLES,
  select: DB.DEV_PROJECTS.SELECT,
  toItem: normalizeDevProjectRow,
  listOrder: { column: "updated_at", ascending: false },
});

export const fetchDevProjectsScoped = store.fetchScoped;
export const fetchDevProjectsByClientId = store.fetchByClientId;
export const fetchDevProjectById = store.fetchById;
export const fetchAssignedDevProjectIds = store.fetchAssignedIds;

export const createDevProject = (input) => store.create(toDevProjectColumns(input), input);

export const updateDevProject = (projectId, input) =>
  store.update(projectId, toDevProjectColumns(input), input, input.status === "inactive" || input.status === "completed");
