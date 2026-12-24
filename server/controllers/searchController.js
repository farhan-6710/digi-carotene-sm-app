const MIN_LENGTH = 2;
const TASK_LIMIT = 8;
const PERSON_LIMIT = 4;
const PROJECT_LIMIT = 3;
const CLIENT_LIMIT = 4;
const LEAD_LIMIT = 4;

const NOTHING = { tasks: [], people: [], projects: [], clients: [], leads: [] };

const PROJECT_TABLES = [
  ["sm", "dc_sm_projects"],
  ["dev", "dc_dev_projects"],
  ["other", "dc_other_projects"],
];

// Characters with a meaning in a database filter become spaces. "_" stands for any letter there, so it gets a "\"
const cleanTerm = (value) => value.replace(/[%,()*"\\]/g, " ").replace(/\s+/g, " ").trim();
const toPattern = (term) => `%${term.replaceAll("_", "\\_")}%`;

// Search everything by name: ?q=. Tasks also by key and description, clients by contact person, leads by company.
// Answers { tasks, people, projects, clients, leads }. The database leaves out what the user may not see
export async function search(req, res) {
  const term = typeof req.query.q === "string" ? cleanTerm(req.query.q) : "";
  if (term.length < MIN_LENGTH) return res.json(NOTHING);

  const { supabase } = res.locals;
  const pattern = toPattern(term);
  const [tasks, people, clients, leads, ...projects] = await Promise.all([
    supabase
      .from("dc_tasks")
      .select("id, key, title, status")
      .or(`key.ilike.${pattern},title.ilike.${pattern},description.ilike.${pattern}`)
      .order("updated_at", { ascending: false })
      .limit(TASK_LIMIT)
      .throwOnError(),
    supabase
      .from("dc_team_members")
      .select("id, member_name")
      .ilike("member_name", pattern)
      .limit(PERSON_LIMIT)
      .throwOnError(),
    supabase
      .from("dc_clients")
      .select("id, client_name")
      .or(`client_name.ilike.${pattern},primary_contact_name.ilike.${pattern}`)
      .order("client_name")
      .limit(CLIENT_LIMIT)
      .throwOnError(),
    supabase
      .from("dc_leads")
      .select("id, name, company")
      .is("deleted_at", null)
      .or(`name.ilike.${pattern},company.ilike.${pattern}`)
      .order("updated_at", { ascending: false })
      .limit(LEAD_LIMIT)
      .throwOnError(),
    ...PROJECT_TABLES.map(([, table]) =>
      supabase.from(table).select("id, project_name").ilike("project_name", pattern).limit(PROJECT_LIMIT).throwOnError(),
    ),
  ]);

  res.json({
    tasks: tasks.data,
    people: people.data,
    clients: clients.data,
    leads: leads.data,
    projects: projects.flatMap(({ data }, index) => data.map((project) => ({ ...project, kind: PROJECT_TABLES[index][0] }))),
  });
}
