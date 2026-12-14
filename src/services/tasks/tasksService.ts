import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import type { Task } from "@/features/tasks-management/types/types";
import type { TaskRow } from "@/features/tasks-management/types/taskRows";
import { mapTaskRow } from "@/features/tasks-management/utils/taskDb";
import { DB } from "@/services/db";
import { fetchAssignedDevProjectIds } from "@/services/projects/devProjectsService";
import { fetchAssignedOtherProjectIds } from "@/services/projects/otherProjectsService";
import { fetchAssignedProjectIds } from "@/services/projects/projectsService";
import { supabase } from "@/services/supabaseClient";
import {
  fetchAssignedTaskIdsForMember,
  fetchFollowedTaskIds,
} from "@/services/tasks/taskLinksService";
import { fetchProjectIdsWhere, type TaskProjectIdSets } from "@/services/tasks/taskProjectIdsService";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

/** Top-level tasks only; child tasks are read by `subtasksService`. */
const selectTasks = () => supabase.from(DB.TASKS.TABLE).select(DB.TASKS.SELECT).is("parent_id", null);
const toTasks = (data: unknown[] | null): Task[] =>
  (data ?? []).map((row) => mapTaskRow(row as TaskRow));
const newestFirst = { ascending: false } as const;

function mergeTasksById(lists: Task[][]): Task[] {
  const map = new Map<string, Task>();
  for (const list of lists) {
    for (const task of list) {
      map.set(task.id, task);
    }
  }
  return [...map.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

async function fetchTasksIn(column: string, ids: string[]): Promise<Task[]> {
  if (ids.length === 0) return [];
  const { data, error } = await selectTasks().in(column, ids).order("updated_at", newestFirst);
  if (error) throw error;
  return toTasks(data);
}

/** All tasks on one `.or()` query across the three project kinds. */
async function fetchTasksOnProjects({ sm, dev, other }: TaskProjectIdSets): Promise<Task[]> {
  const filters: string[] = [];
  if (sm.length > 0) filters.push(`sm_project_id.in.(${sm.join(",")})`);
  if (dev.length > 0) filters.push(`dev_project_id.in.(${dev.join(",")})`);
  if (other.length > 0) filters.push(`other_project_id.in.(${other.join(",")})`);
  if (filters.length === 0) return [];

  const { data, error } = await selectTasks().or(filters.join(",")).order("updated_at", newestFirst);
  if (error) throw error;
  return toTasks(data);
}

export async function fetchTasksForClient(clientId: string | null): Promise<Task[]> {
  if (!clientId) return [];
  const { sm, dev, other } = await fetchProjectIdsWhere("client_id", clientId);
  const lists = await Promise.all([
    fetchTasksIn("sm_project_id", sm),
    fetchTasksIn("dev_project_id", dev),
    fetchTasksIn("other_project_id", other),
  ]);
  return mergeTasksById(lists);
}

export async function fetchTasksForMember(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<Task[]> {
  if (!teamMemberId) return [];

  if (teamRole === "admin") {
    const { data, error } = await selectTasks().order("updated_at", newestFirst);
    if (error) throw error;
    return toTasks(data);
  }

  // Team-role managers: all tasks on assigned SM/Dev/Other projects.
  if (isAdminOrManagerRole(teamRole)) {
    const [sm, dev, other] = await Promise.all([
      fetchAssignedProjectIds(teamMemberId),
      fetchAssignedDevProjectIds(teamMemberId),
      fetchAssignedOtherProjectIds(teamMemberId),
    ]);
    return fetchTasksOnProjects({ sm, dev, other });
  }

  // Executives (and others): raised / assigned / deps, plus projects they manage.
  const [raisedResult, assignedIds, followerIds, managed] = await Promise.all([
    selectTasks().eq("created_by_team_member_id", teamMemberId).order("updated_at", newestFirst),
    fetchAssignedTaskIdsForMember(teamMemberId),
    fetchFollowedTaskIds(teamMemberId),
    fetchProjectIdsWhere("manager_id", teamMemberId),
  ]);

  if (raisedResult.error) throw raisedResult.error;

  const [assigned, tagged, managedTasks] = await Promise.all([
    fetchTasksIn("id", assignedIds),
    fetchTasksIn("id", followerIds),
    fetchTasksOnProjects(managed),
  ]);

  return mergeTasksById([toTasks(raisedResult.data), assigned, tagged, managedTasks]);
}

export async function fetchTaskById(taskId: string): Promise<Task | null> {
  const { data, error } = await selectTasks().eq("id", taskId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapTaskRow(data as TaskRow);
}

/** Every unfinished task and subtask the signed-in person may see; the database limits the rows. */
export async function fetchOpenWork(): Promise<Task[]> {
  const { data, error } = await supabase.from(DB.TASKS.TABLE).select(DB.TASKS.SELECT).not("status", "in", "(done,cancelled)");
  if (error) throw error;
  return toTasks(data);
}
