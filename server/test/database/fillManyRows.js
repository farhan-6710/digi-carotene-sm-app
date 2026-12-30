// Fills an organisation of fillOrganisation.js with as many rows as an agency has after some months, and with a login for
// every kind of role. The same rows come each time, so two databases or two sets of access rules can be compared
import { insert, runAs, signUp } from "./testDatabase";

const OWN = { read: "own", create: "all", update: "own", delete: "own" };
const OWN_WORK = { tasks: OWN, posts: OWN, productionPlans: { ...OWN, contents: "all" }, projects: OWN, clients: OWN };
const ALL_ON_OWN = { read: "own", create: "all", update: "all", delete: "all" };
const READ_ALL = { read: "all" };

// The name of each login and what its role may do
const ROLES = {
  own1: OWN_WORK,
  own2: OWN_WORK,
  own3: { ...OWN_WORK, leads: { ...OWN, assign: "all" }, shoots: READ_ALL },
  updatesAll: { tasks: ALL_ON_OWN, posts: { ...ALL_ON_OWN, approve: "all" }, projects: ALL_ON_OWN, productionPlans: ALL_ON_OWN,
    clients: ALL_ON_OWN, leads: ALL_ON_OWN },
  onlyOwnTasks: { tasks: OWN },
  onlyReadsTasks: { tasks: { read: "own" } },
  onlyCreatesTasks: { tasks: { read: "own", create: "all" } },
  allTasks: { tasks: READ_ALL },
  onlyProjects: { projects: OWN },
  onlyPosts: { posts: { ...OWN, approve: "all" } },
  onlyPlans: { productionPlans: OWN },
  sales: { leads: ALL_ON_OWN, clients: READ_ALL, reports: READ_ALL, auditLog: READ_ALL },
  onlyOwnLeads: { leads: OWN },
  onlyResults: { results: READ_ALL },
  nothing: {},
};

// Temporary functions that choose at random, and always the same after setseed
const CHOOSE = `
  create function pg_temp.some(ids uuid[]) returns uuid language sql volatile as 'select ids[1 + floor(random() * array_length(ids, 1))]';
  create function pg_temp.word(words text[]) returns text language sql volatile as 'select words[1 + floor(random() * array_length(words, 1))]';
  create function pg_temp.id(kind text, n int) returns uuid language sql immutable as 'select md5(kind || n)::uuid';
  create function pg_temp.ids(kind text, n int) returns uuid[] language sql immutable as 'select array_agg(md5(kind || i)::uuid) from generate_series(1, n) i';`;

const rows = (count) => `from generate_series(1, ${count}) i`;
const PLACES = ["sm", "dev", "other"];
const DAY = "date '2026-12-15'";
const ANY_DAY = `${DAY} - 60 + floor(random() * 120)::int`;

// 42 projects. Every person manages, made or works on some of them
const addProjects = (kind) => `
  insert into dc_${kind}_projects (id, organisation_id, project_name, client_id, manager_id, created_by)
    select pg_temp.id('${kind}', i), :org, '${kind} ' || i, pg_temp.some(:clients), pg_temp.some(:people),
      case when random() < 0.3 then pg_temp.some(:people) end ${rows(14)};
  insert into dc_${kind}_project_team_members (project_id, member_id, ended_at)
    select pg_temp.id('${kind}', i), person, case when random() < 0.3 then now() end
    ${rows(14)}, unnest(:people) person where random() < 0.2;`;

// 200 tasks, 60 of them subtasks. A subtask is on the project of its parent
const TASKS = `
  insert into dc_tasks (id, organisation_id, title, sm_project_id, dev_project_id, other_project_id, created_by_team_member_id,
      reviewer_id, due_at, client_visible, key, status, updated_at)
    select pg_temp.id('task', i), :org, 'Task ' || i, case when i % 3 = 0 then pg_temp.id('sm', 1 + i % 14) end,
      case when i % 3 = 1 then pg_temp.id('dev', 1 + i % 14) end, case when i % 3 = 2 then pg_temp.id('other', 1 + i % 14) end,
      pg_temp.some(:people), case when random() < 0.3 then pg_temp.some(:people) end, ${DAY}, random() < 0.4, 'MANY-' || i,
      pg_temp.word('{todo,in_progress,in_review,done}'), ${DAY} + i * interval '1 minute' ${rows(140)};
  insert into dc_tasks (id, organisation_id, title, sm_project_id, dev_project_id, other_project_id, parent_id,
      created_by_team_member_id, reviewer_id, due_at, client_visible, key, status, updated_at)
    select pg_temp.id('task', 140 + i), :org, 'Subtask ' || i, sm_project_id, dev_project_id, other_project_id, t.id,
      pg_temp.some(:people), case when random() < 0.3 then pg_temp.some(:people) end, ${DAY}, client_visible, 'MANY-' || 140 + i,
      pg_temp.word('{todo,in_progress,in_review,done}'), ${DAY} + i * interval '1 minute'
    ${rows(60)} join dc_tasks t on t.id = pg_temp.id('task', i);
  insert into dc_task_assignees (task_id, team_member_id)
    select pg_temp.id('task', i), person ${rows(200)}, unnest(:people) person where random() < 0.1;
  insert into dc_task_followers (task_id, team_member_id)
    select pg_temp.id('task', i), person ${rows(200)}, unnest(:people) person where random() < 0.04;
  insert into dc_task_dependencies (task_id, depends_on_id)
    select pg_temp.id('task', i), pg_temp.id('task', i - 5) ${rows(200)} where i > 5 and i % 4 = 0;
  insert into dc_task_checklist_items (task_id, title, created_by)
    select pg_temp.id('task', 1 + i % 200), 'Step ' || i, pg_temp.some(:people) ${rows(200)};
  insert into dc_task_comments (id, task_id, body, author_team_member_id, author_client_id)
    select pg_temp.id('comment', i), pg_temp.id('task', 1 + i % 200), 'Comment ' || i,
      case when i % 5 > 0 then pg_temp.some(:people) end, case when i % 5 = 0 then pg_temp.some(:clients) end ${rows(400)};
  insert into dc_task_activity (task_id, actor_id, action, field)
    select pg_temp.id('task', 1 + i % 200), pg_temp.some(:people), 'changed', 'title' ${rows(800)};
  insert into dc_task_comment_reads (task_id, team_member_id)
    select pg_temp.id('task', i), person ${rows(100)}, unnest(:people) person where random() < 0.2;`;

const POSTS_AND_PLANS = `
  insert into dc_posts (id, organisation_id, project_id, post_title, to_be_posted_date, to_be_posted_time, status, created_by, script)
    select pg_temp.id('post', i), :org, pg_temp.id('sm', 1 + i % 14), 'Post ' || i, ${ANY_DAY}, '10:00',
      pg_temp.word('{editing,approved,scheduled,posted}'), case when random() < 0.5 then pg_temp.some(:people) end, repeat('word ', 60)
    ${rows(600)};
  insert into dc_post_approval_requests (id, organisation_id, project_id, requested_by_team_member_id, post_payload)
    select pg_temp.id('request', i), :org, pg_temp.id('sm', 1 + i % 14), pg_temp.some(:people), '{}' ${rows(40)};
  insert into dc_production_plans (id, organisation_id, plan_name, client_id, manager_id, shoot_incharge_id, shoot_date, created_by)
    select pg_temp.id('plan', i), :org, 'Plan ' || i, pg_temp.some(:clients), pg_temp.some(:people), pg_temp.some(:people), ${ANY_DAY},
      case when random() < 0.3 then pg_temp.some(:people) end ${rows(40)};
  insert into dc_production_plan_team_members (production_plan_id, member_id, ended_at)
    select pg_temp.id('plan', i), person, case when random() < 0.3 then now() end
    ${rows(40)}, unnest(:people) person where random() < 0.15;
  insert into dc_production_plan_items (id, production_plan_id, item_name)
    select pg_temp.id('item', i), pg_temp.id('plan', 1 + i % 40), 'Content ' || i ${rows(300)};
  insert into dc_shoot_bookings (id, organisation_id, client_id, production_plan_id, shoot_date, start_time, end_time)
    select pg_temp.id('shoot', i), :org, pg_temp.some(:clients), case when i % 2 = 0 then pg_temp.id('plan', 1 + i % 40) end,
      ${DAY} - 60 + i, '14:00', '16:00' ${rows(100)};`;

const LEADS = `
  insert into dc_leads (id, organisation_id, name, company, stage, owner_id, created_at, deleted_at)
    select pg_temp.id('lead', i), :org, 'Lead ' || i, 'Company ' || i, pg_temp.word('{new,contacted,qualified,meeting}'),
      case when random() < 0.9 then pg_temp.some(:people) end, ${ANY_DAY}, case when i % 20 = 0 then now() end ${rows(400)};
  insert into dc_lead_notes (lead_id, body, author_id)
    select pg_temp.id('lead', 1 + i % 400), 'Note ' || i, pg_temp.some(:people) ${rows(600)};
  insert into dc_lead_follow_ups (lead_id, follow_up_date, due_at, status, owner_id, completed_at)
    select pg_temp.id('lead', 1 + i % 400), ${DAY}, ${DAY}, case when i % 2 = 0 then 'done' else 'pending' end, pg_temp.some(:people),
      case when i % 2 = 0 then ${DAY}::timestamptz end ${rows(600)};
  insert into dc_lead_tasks (lead_id, title, priority, eta_date, eta_time)
    select pg_temp.id('lead', 1 + i % 400), 'Task ' || i, 'low', ${DAY}, '10:00' ${rows(100)};
  insert into dc_lead_meetings (lead_id, title, from_date, from_time, to_date, to_time, venue, owner_id)
    select pg_temp.id('lead', 1 + i % 400), 'Meeting ' || i, ${ANY_DAY}, '10:00', ${DAY}, '11:00', 'online', pg_temp.some(:people) ${rows(150)};
  insert into dc_lead_calls (lead_id, title, start_date, start_time, duration_minutes, owner_id)
    select pg_temp.id('lead', 1 + i % 400), 'Call ' || i, ${ANY_DAY}, '10:00', 5, pg_temp.some(:people) ${rows(300)};
  insert into dc_lead_stage_history (lead_id, to_stage, changed_by)
    select pg_temp.id('lead', 1 + i % 400), 'contacted', pg_temp.some(:people) ${rows(1000)};`;

const LOGS = `
  insert into dc_notifications (recipient_id, type, task_id, lead_id, production_plan_id, shoot_booking_id, created_at, read_at)
    select pg_temp.some(:people), case i % 4 when 0 then 'task_due' when 1 then 'lead_assigned' when 2 then 'plan_assigned' else 'shoot_booked' end,
      case when i % 4 = 0 then pg_temp.id('task', 1 + i % 200) end, case when i % 4 = 1 then pg_temp.id('lead', i % 400 + 1) end,
      case when i % 4 = 2 then pg_temp.id('plan', 1 + i % 40) end, case when i % 4 = 3 then pg_temp.id('shoot', 1 + i % 100) end,
      ${DAY} + i * interval '1 minute', case when i % 3 = 0 then now() end ${rows(1000)};
  insert into dc_audit_log (organisation_id, entity_type, entity_id, field, actor_id)
    select :org, case when i % 4 = 0 then 'client' else 'lead' end,
      case when i % 4 = 0 then pg_temp.some(:clients) else pg_temp.id('lead', 1 + i % 400) end, 'stage', pg_temp.some(:people) ${rows(2000)};`;

// Answers the logins: { admin, member, client, own1, … }, and the ids that the names of the rows stand for
export async function fillManyRows(db, organisation) {
  const logins = { admin: organisation.admin, member: organisation.memberLogin, client: organisation.clientLogin };
  const people = { admin: organisation.adminMember.id, member: organisation.member.id };
  for (const [name, permissions] of Object.entries(ROLES)) {
    const email = `${name}@many.test`;
    people[name] = await runAs(db, organisation.admin, async (tx) => {
      const role = await insert(tx, "dc_roles", { name, permissions });
      return (await insert(tx, "dc_team_members", { member_name: name, email, role_id: role.id })).id;
    });
    logins[name] = await signUp(db, email);
  }

  const list = (ids) => `'{${ids.join()}}'::uuid[]`;
  const sql = [
    `insert into dc_clients (id, organisation_id, client_name, created_by)
      select pg_temp.id('client', i), :org, 'Client ' || i, case when random() < 0.3 then pg_temp.some(:people) end ${rows(39)};`,
    ...PLACES.map(addProjects), TASKS, POSTS_AND_PLANS, LEADS, LOGS,
  ].join("\n")
    .replaceAll(":org", `'${organisation.id}'`)
    .replaceAll(":people", list(Object.values(people)))
    .replaceAll(":clients", `(${list([organisation.client.id])} || pg_temp.ids('client', 39))`);
  // Without triggers, which would add notifications and history of their own
  await db.exec(`${CHOOSE} select setseed(0.5); set session_replication_role = replica; ${sql} set session_replication_role = origin; analyze;`);
  return { logins, people };
}
