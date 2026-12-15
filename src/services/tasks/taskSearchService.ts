import type { TaskSearchRows } from "@/features/tasks-management/types/taskSearch";
import { TASK_SEARCH_PERSON_LIMIT, TASK_SEARCH_PROJECT_LIMIT, TASK_SEARCH_TASK_LIMIT } from "@/features/tasks-management/constants/taskSearch";
import type { ProjectKind } from "@/features/sm-projects/types/types";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const PROJECT_TABLES: [ProjectKind, string][] = [
  ["sm", DB.PROJECTS.TABLE],
  ["dev", DB.DEV_PROJECTS.TABLE],
  ["other", DB.OTHER_PROJECTS.TABLE],
];

/** `term` must already be cleaned by `cleanSearchTerm`. Row-level security limits what each person finds. */
export async function searchTasksPeopleProjects(term: string): Promise<TaskSearchRows> {
  const like = `%${term}%`;
  const [tasks, people, ...projects] = await Promise.all([
    supabase
      .from(DB.TASKS.TABLE)
      .select(DB.TASK_SEARCH.TASK)
      .is("deleted_at", null)
      .or(`key.ilike.${like},title.ilike.${like},description.ilike.${like}`)
      .order("updated_at", { ascending: false })
      .limit(TASK_SEARCH_TASK_LIMIT),
    supabase.from(DB.TEAM_MEMBERS.TABLE).select(DB.TASK_SEARCH.PERSON).ilike("member_name", like).limit(TASK_SEARCH_PERSON_LIMIT),
    ...PROJECT_TABLES.map(([, table]) =>
      supabase.from(table).select(DB.TASK_SEARCH.PROJECT).ilike("project_name", like).limit(TASK_SEARCH_PROJECT_LIMIT),
    ),
  ]);

  const failed = [tasks, people, ...projects].find((response) => response.error);
  if (failed?.error) throw new Error(failed.error.message);

  return {
    tasks: (tasks.data ?? []) as unknown as TaskSearchRows["tasks"],
    people: (people.data ?? []) as unknown as TaskSearchRows["people"],
    projects: projects.flatMap((response, index) =>
      ((response.data ?? []) as unknown as { id: string; project_name: string }[]).map((row) => ({
        ...row,
        kind: PROJECT_TABLES[index][0],
      })),
    ),
  };
}
