import type { CreateOtherProjectInput, UpdateOtherProjectInput } from "@/features/other-projects/types/types";
import { DB } from "@/services/db";
import { OTHER_PROJECT_TABLES } from "@/services/db/projectTables";
import { normalizeOtherProjectRow, toOtherProjectColumns } from "@/services/projects/otherProjectMappers";
import { createProjectStore } from "@/services/projects/projectStoreService";

const store = createProjectStore({
  tables: OTHER_PROJECT_TABLES,
  select: DB.OTHER_PROJECTS.SELECT,
  toItem: normalizeOtherProjectRow,
  listOrder: { column: "updated_at", ascending: false },
});

export const fetchOtherProjectsScoped = store.fetchScoped;
export const fetchOtherProjectsByClientId = store.fetchByClientId;
export const fetchOtherProjectById = store.fetchById;
export const fetchAssignedOtherProjectIds = store.fetchAssignedIds;

export const createOtherProject = (input: CreateOtherProjectInput) => store.create(toOtherProjectColumns(input), input);

export function updateOtherProject(projectId: string, input: UpdateOtherProjectInput): Promise<void> {
  const { isActive } = input;
  const columns = { ...toOtherProjectColumns(input), ...(isActive !== undefined ? { is_active: isActive } : {}) };
  return store.update(projectId, columns, input, isActive === false);
}
