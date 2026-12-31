// Puts a row in every table for one organisation, with the logins of its people. It names no organisation_id and no task
// key, exactly like the server from before the organisations, so it also shows that the old inserts still work
import { getOne, insert, runAs, signUp } from "./testDatabase";

export const SHOOT = { shoot_date: "2030-05-10", start_time: "10:00", end_time: "12:00" };
const EVERYTHING = { read: "all", create: "all", update: "all", delete: "all" };
const DAY = { metric_date: "2026-12-01" };

// Adds nothing when the table is missing: the databases of the script tests are older than some tables
async function insertIfTable(tx, table, row) {
  const { found } = await getOne(tx, "select to_regclass($1) is not null as found", [`public.${table}`]);
  return found ? insert(tx, table, row) : null;
}

// Register an organisation, as the page "Create organisation" does. Answers its id and the login of its admin
export async function register(db, name) {
  const admin = await signUp(db, `admin@${name}.test`);
  const { id } = await runAs(db, admin, (tx) =>
    getOne(tx, "select public.dc_create_organisation($1, $2) as id", [name, `Admin of ${name}`]));
  return { id, admin };
}

// A team member and a client, each with a login. The role of the member opens everything but is not the admin role
export async function addPeople(db, name, admin) {
  const people = await runAs(db, admin, async (tx) => {
    const adminMember = await getOne(tx, "select id, role_id from public.dc_team_members where id = public.dc_current_team_member_id()");
    const screens = ["tasks", "posts", "productionPlans", "shoots", "clients", "projects", "results", "leads", "crmSettings", "auditLog"];
    const extra = { approve: "all", contents: "all", assign: "all", import: "all", socials: "all" };
    const permissions = Object.fromEntries(screens.map((screen) => [screen, { ...EVERYTHING, ...extra }]));
    const role = await insert(tx, "dc_roles", { name: "Everything", permissions });
    const member = await insert(tx, "dc_team_members", { member_name: `Member of ${name}`, email: `member@${name}.test`, role_id: role.id });
    const client = await insert(tx, "dc_clients", { client_name: `Client of ${name}`, email: `client@${name}.test`, mobile_number: "+91 90000 00001" });
    return { adminMember, role, member, client };
  });
  return { ...people, memberLogin: await signUp(db, `member@${name}.test`), clientLogin: await signUp(db, `client@${name}.test`) };
}

async function addWork(tx, name, { adminMember, member, client }) {
  const project = { client_id: client.id, manager_id: adminMember.id };
  const smProject = await insert(tx, "dc_sm_projects", { ...project, project_name: "SM", share_token: `project-of-${name}` });
  const devProject = await insert(tx, "dc_dev_projects", { ...project, project_name: "Website" });
  const otherProject = await insert(tx, "dc_other_projects", { ...project, project_name: "Other" });
  await insert(tx, "dc_sm_project_team_members", { project_id: smProject.id, member_id: member.id });
  await insert(tx, "dc_dev_project_team_members", { project_id: devProject.id, member_id: member.id });
  await insert(tx, "dc_other_project_team_members", { project_id: otherProject.id, member_id: member.id });

  const plan = await insert(tx, "dc_production_plans", {
    ...project, plan_name: "Plan", shoot_date: SHOOT.shoot_date, shoot_incharge_id: member.id, share_token: `plan-of-${name}` });
  await insert(tx, "dc_production_plan_team_members", { production_plan_id: plan.id, member_id: member.id });
  const item = await insert(tx, "dc_production_plan_items", { production_plan_id: plan.id, item_name: "Reel" });
  const post = await insert(tx, "dc_posts", {
    project_id: smProject.id, to_be_posted_date: "2030-01-01", to_be_posted_time: "10:00", source_production_plan_item_id: item.id });
  await insert(tx, "dc_post_approval_requests", { project_id: smProject.id, requested_by_team_member_id: adminMember.id, post_payload: {} });

  const newTask = { created_by_team_member_id: adminMember.id, due_at: "2030-01-01T10:00:00Z" };
  const task = await insert(tx, "dc_tasks", {
    ...newTask, title: "Task", sm_project_id: smProject.id, client_visible: true, reviewer_id: member.id });
  const devTask = await insert(tx, "dc_tasks", { ...newTask, title: "Website task", dev_project_id: devProject.id });
  await insert(tx, "dc_tasks", { ...newTask, title: "Other task", other_project_id: otherProject.id });
  await insert(tx, "dc_tasks", { ...newTask, title: "Subtask", parent_id: task.id });
  await insert(tx, "dc_task_assignees", { task_id: task.id, team_member_id: member.id });
  await insert(tx, "dc_task_followers", { task_id: devTask.id, team_member_id: member.id });
  await tx.query("select public.dc_task_add_dependency($1, $2)", [task.id, devTask.id]);
  await tx.query("select public.dc_task_transition($1, 'start')", [task.id]);
  await insert(tx, "dc_task_checklist_items", { task_id: task.id, title: "Step", created_by: adminMember.id, done_by: adminMember.id });
  const comment = await insert(tx, "dc_task_comments", {
    task_id: task.id, author_team_member_id: adminMember.id, body: "Hello", mentioned_team_member_ids: [member.id] });
  const file = await insertIfTable(tx, "dc_task_files", { task_id: task.id, author_team_member_id: adminMember.id, file_name: "a.png", size_bytes: 1 });
  await insert(tx, "dc_task_comment_reads", { task_id: task.id, team_member_id: adminMember.id });
  await insert(tx, "dc_task_saved_views", { team_member_id: adminMember.id, name: "Late", shared: true });
  await insert(tx, "dc_team_todos", { team_member_id: adminMember.id, title: "To-do", eta_date: "2030-01-01", eta_time: "10:00" });
  return { smProject, devProject, otherProject, plan, item, post, task, devTask, comment, file };
}

async function addLeads(tx, name, { adminMember, member, client }) {
  const rule = await insert(tx, "dc_assignment_rules", { name: "All leads", strategy: "round_robin", member_ids: [member.id] });
  const contact = { phone: "9000000001", phone_e164: "+919000000001" };
  // Without an owner, so the rule gives it to the member
  const lead = await insert(tx, "dc_leads", { name: `Lead of ${name}`, email: `lead@${name}.test`, ...contact });
  const wonLead = await insert(tx, "dc_leads", { name: `Won by ${name}`, stage: "won", expected_value_monthly: 1000 });
  await tx.query("update public.dc_leads set converted_client_id = $1 where id = $2", [client.id, wonLead.id]);
  const about = { lead_id: lead.id };
  await insert(tx, "dc_lead_notes", { ...about, body: "Note" });
  await insertIfTable(tx, "dc_lead_stars", { ...about, team_member_id: adminMember.id });
  await insert(tx, "dc_lead_follow_ups", { ...about, follow_up_date: "2030-01-01", follow_up_time: "10:00 AM" });
  await insert(tx, "dc_lead_tasks", { ...about, title: "Send offer", priority: "low", eta_date: "2030-01-01", eta_time: "10:00" });
  await insert(tx, "dc_lead_meetings", {
    ...about, title: "Meeting", from_date: "2030-01-01", from_time: "10:00", to_date: "2030-01-01", to_time: "11:00",
    venue: "online", attendee_ids: [member.id] });
  await insert(tx, "dc_lead_calls", { ...about, title: "Call", start_date: "2030-01-01", start_time: "10:00", duration_minutes: 5 });
  return { rule, lead, wonLead };
}

async function addNumbers(tx, { client }) {
  // The same accounts in every organisation: two agencies can work for one brand
  const adAccount = await insert(tx, "dc_growth_ad_accounts", { account_name: "Brand", ad_account_id: "act_1", client_id: client.id });
  const campaign = { ad_account_id: adAccount.id, campaign_id: "c1" };
  await insert(tx, "dc_growth_adsets", { ...campaign, adset_id: "s1", adset_name: "Set" });
  await insert(tx, "dc_growth_ads", { ...campaign, adset_id: "s1", ad_id: "a1", ad_name: "Ad" });
  await insert(tx, "dc_growth_campaign_daily_metrics", { ...campaign, ...DAY, campaign_name: "Campaign", status: "Active" });
  await insert(tx, "dc_growth_adset_daily_metrics", { ...campaign, ...DAY, adset_id: "s1", adset_name: "Set" });
  await insert(tx, "dc_growth_ad_daily_metrics", { ...campaign, ...DAY, adset_id: "s1", ad_id: "a1", ad_name: "Ad" });
  await insert(tx, "dc_growth_benchmarks", { ...campaign, level: "campaign", item_id: "c1", mode: "manual" });

  const organicAccount = await insert(tx, "dc_growth_organic_accounts", {
    platform: "instagram", account_name: "Brand", account_id: "ig_1", client_id: client.id });
  const profile = await insert(tx, "dc_growth_organic_profiles", {
    organic_account_id: organicAccount.id, instagram_id: "ig_1", username: "brand" });
  await insert(tx, "dc_growth_organic_posts", { account_id: profile.id, post_id: "p1", media_type: "REEL", created_at: "2026-12-01T10:00:00Z" });
  await insert(tx, "dc_growth_organic_daily_followers", { account_id: profile.id, date: "2026-12-01" });
  return { adAccount, organicAccount };
}

// Fill all tables of an organisation. Answers the rows that the tests ask for by their id
export async function fillOrganisation(db, name, admin) {
  const people = await addPeople(db, name, admin);
  const { adminMember, client, clientLogin } = people;
  const rows = await runAs(db, admin, async (tx) => {
    await insert(tx, "dc_crm_saved_views", { team_member_id: adminMember.id, name: "My leads" });
    await insert(tx, "dc_crm_user_preferences", { team_member_id: adminMember.id, lead_columns: ["name"] });
    await tx.query("update public.dc_crm_settings set fallback_owner_id = $1", [adminMember.id]);
    return { ...(await addWork(tx, name, people)), ...(await addLeads(tx, name, people)), ...(await addNumbers(tx, people)) };
  });

  // What only a client does. Every organisation books the same time
  const { shoot, answer, clientFile } = await runAs(db, clientLogin, async (tx) => ({
    shoot: await insert(tx, "dc_shoot_bookings", { client_id: client.id, ...SHOOT }),
    answer: await insert(tx, "dc_task_comments", {
      task_id: rows.task.id, author_client_id: client.id, body: "Thanks", mentioned_client_ids: [client.id], parent_comment_id: rows.comment.id }),
    clientFile: await insertIfTable(tx, "dc_task_files", { task_id: rows.task.id, author_client_id: client.id, file_name: "b.pdf", size_bytes: 1 }),
  }));
  return { name, admin, ...people, ...rows, shoot, answer, clientFile };
}

// Register an organisation and fill it
export async function makeOrganisation(db, name) {
  const { id, admin } = await register(db, name);
  await runAs(db, admin, (tx) => insert(tx, "dc_organisation_keys", { meta_key: `key of ${name}` }));
  return { id, ...(await fillOrganisation(db, name, admin)) };
}
