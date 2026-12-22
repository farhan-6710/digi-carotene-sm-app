const MIN_LENGTH = 2;
const TASK_LIMIT = 8;
const PERSON_LIMIT = 4;
const PROJECT_LIMIT = 3;

const PROJECT_TABLES = [
  ["sm", "sm_projects"],
  ["dev", "dev_projects"],
  ["other", "other_projects"],
];

// Characters with a meaning in a database filter become spaces. "_" stands for any letter there, so it gets a "\"
const cleanTerm = (value) => value.replace(/[%,()*"\\]/g, " ").replace(/\s+/g, " ").trim();
const toPattern = (term) => `%${term.replaceAll("_", "\\_")}%`;

// Search tasks by key, title or description, and people and projects by name: ?q=.
// Answers { tasks, people, projects }. The database leaves out what the user may not see
export async function searchTasks(req, res) {
  const term = typeof req.query.q === "string" ? cleanTerm(req.query.q) : "";
  if (term.length < MIN_LENGTH) return res.json({ tasks: [], people: [], projects: [] });

  const { supabase } = res.locals;
  const pattern = toPattern(term);
  const [tasks, people, ...projects] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, key, title, status")
      .is("deleted_at", null)
      .or(`key.ilike.${pattern},title.ilike.${pattern},description.ilike.${pattern}`)
      .order("updated_at", { ascending: false })
      .limit(TASK_LIMIT)
      .throwOnError(),
    supabase.from("team_members").select("id, member_name").ilike("member_name", pattern).limit(PERSON_LIMIT).throwOnError(),
    ...PROJECT_TABLES.map(([, table]) =>
      supabase.from(table).select("id, project_name").ilike("project_name", pattern).limit(PROJECT_LIMIT).throwOnError(),
    ),
  ]);

  res.json({
    tasks: tasks.data,
    people: people.data,
    projects: projects.flatMap(({ data }, index) => data.map((project) => ({ ...project, kind: PROJECT_TABLES[index][0] }))),
  });
}
