import { beforeAll, describe, expect, test } from "vitest";
import { getCallableFunctions, getTables } from "./catalog";
import { addPeople, makeOrganisation, register, SHOOT } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, tryAs } from "./testDatabase";

// Every function that can be called from outside, with the ids of organisation A. The callers are of organisation B,
// which has people but no work. So whatever they get back would be of A
const db = await makeDatabase();
const tables = await getTables(db);
const callable = await getCallableFunctions(db, "authenticated");
const RULE = "P0001";

let a;
const callers = {};
const DAY = SHOOT.shoot_date;
const DUE = "2031-01-01T10:00:00Z";

// The values for each function
const CALLS = {
  dc_can_edit_task_checklist: () => [a.task.id],
  dc_can_manage_task_people: () => [a.task.id],
  dc_can_see_task: () => [a.task.id],
  dc_client_can_access_task: () => [a.task.id],
  dc_client_project_ids: () => [],
  dc_convert_lead_to_client: () => [a.wonLead.id, { client_name: "Taken" }],
  dc_crm_bulk_update_leads: () => [[a.lead.id], "tag", "taken"],
  dc_crm_can_edit_lead: () => [a.lead.id],
  dc_crm_can_view_lead: () => [a.lead.id],
  dc_crm_fallback_owner: () => [a.id],
  dc_crm_find_duplicates: () => [a.lead.phone_e164, a.client.email],
  dc_crm_merge_leads: () => [a.lead.id, a.wonLead.id, {}],
  dc_crm_pick_owner: () => [a.id, "other", "", "", []],
  dc_delete_organisation: () => ["a"],
  dc_delete_organisation_files: () => ["a"],
  dc_fetch_organisations: () => [],
  dc_fetch_shoot_busy_slots: () => [DAY, DAY],
  dc_is_linked_to_task: () => [a.task.id, a.task.id],
  dc_is_task_assignee: () => [a.task.id],
  dc_leftover_task_files: () => [],
  dc_link_profile_by_email: () => [a.member.email],
  dc_manages_task_project: () => [a.smProject.id, a.devProject.id, a.otherProject.id],
  dc_my_client_ids: () => [],
  dc_my_lead_ids: () => [],
  dc_my_linked_task_ids: () => [],
  dc_my_parent_task_ids: () => [],
  dc_my_plan_ids: () => [],
  dc_my_project_ids: () => [],
  dc_my_work_project_ids: () => [],
  dc_set_organisation_active: () => [a.id, false],
  dc_task_add_dependency: () => [a.devTask.id, a.task.id],
  dc_task_reschedule: () => [a.task.id, DUE, true],
  dc_task_transition: () => [a.task.id, "complete"],
  dc_task_unread_counts: () => [[a.task.id]],
  dc_works_on_task_project: () => [a.smProject.id, a.devProject.id, a.otherProject.id],
};

// These answer something about the caller, or nothing about any row. Each has its own test here or in a file next to this
const OWN_ANSWERS = {
  dc_create_organisation: () => ["Another one", "Someone"],
  dc_crm_follow_up_due_at: () => [DAY, "10:00 AM"],
  dc_crm_phone_digits: () => [a.lead.phone],
  dc_crm_reaches_lead: () => ["read", a.member.id],
  dc_current_organisation_id: () => [],
  dc_current_profile_client_id: () => [],
  dc_current_team_member_id: () => [],
  dc_fetch_admins: () => [],
  dc_fetch_shared_production_plan: () => ["unknown"],
  dc_fetch_shared_project: () => ["unknown"],
  dc_is_admin: () => [],
  dc_is_organisation_paused: () => [],
  dc_is_team_profile: () => [],
  dc_meeting_starts_at: () => [null],
  dc_permission: () => ["tasks", "read"],
  dc_task_bulk: () => [[a.task.id], "priority", { priority: "low" }],
  submit_website_lead: () => ["website_contact_page", "Visitor", "visitor@test.test"],
};

const isNothing = (value) => [null, false, 0, ""].includes(value);
const call = (name, values, login, options) => {
  const places = values.map((_, index) => `$${index + 1}`);
  return tryAs(db, login, `select * from public.${name}(${places})`, values, options);
};

// All rows of organisation A, to see that a call changed none
const getEverythingOfA = async (tx) => {
  const answers = [];
  for (const table of tables) {
    const { rows } = await tx.query(`select to_jsonb(r)::text as row from public.${table} r order by 1`);
    answers.push(rows.map(({ row }) => row).filter((row) => a.texts.some((text) => row.includes(text))));
  }
  return answers;
};

beforeAll(async () => {
  a = await makeOrganisation(db, "a");
  // Who reads only their own leads also sees those without an owner
  await db.query("update public.dc_leads set owner_id = null where id = $1", [a.wonLead.id]);
  const { rows } = await db.query("select id from public.dc_team_members union select id from public.dc_clients union select id from auth.users");
  a.texts = [a.id, ...rows.map(({ id }) => id)];
  a.everything = await getEverythingOfA(db);

  const { admin } = await register(db, "b");
  const people = await addPeople(db, "b", admin);
  // Both clients have the same phone number, which is what the duplicates below look for
  await db.query("update public.dc_clients set mobile_number = null where id = $1", [people.client.id]);
  // The admin may read "all", this member only "own"
  await db.query(`update public.dc_roles set permissions = replace(permissions::text, '"read": "all"', '"read": "own"')::jsonb where id = $1`, [people.role.id]);
  Object.assign(callers, { admin, member: people.memberLogin, client: people.clientLogin });
});

test("every function that can be called has a test", () => {
  expect(callable).toEqual([...Object.keys(CALLS), ...Object.keys(OWN_ANSWERS)].sort());
});

test("a guest can call only the share links, the public form and the form of the website", async () => {
  expect(await getCallableFunctions(db, "anon")).toEqual(["dc_fetch_shared_production_plan", "dc_fetch_shared_project", "dc_intake_form", "submit_website_lead"]);
});

describe.each(["admin", "member", "client"])("%s of another organisation", (who) => {
  test.each(Object.keys(CALLS))("gets nothing from %s", async (name) => {
    const { rows, error, checked } = await call(name, CALLS[name](), callers[who], { check: getEverythingOfA });
    if (error) expect(error.code, error.message).toBe(RULE);
    else expect(rows.flatMap(Object.values).filter((value) => !isNothing(value))).toEqual([]);
    expect(checked).toEqual(a.everything);
  });

  test.each(Object.keys(OWN_ANSWERS))("sees nothing of A in %s", async (name) => {
    const { rows, error, checked } = await call(name, OWN_ANSWERS[name](), callers[who], { check: getEverythingOfA });
    if (error) expect(["Only team members can update tasks.", "You already belong to an organisation.", "not_available"]).toContain(error.message);
    // The answer for many tasks repeats the id that was asked for
    const answer = JSON.stringify(rows ?? []).replaceAll(a.task.id, "");
    for (const text of [...a.texts, "Client of a", "Admin of a"]) expect(answer).not.toContain(text);
    expect(checked).toEqual(a.everything);
  });

  test("changes no task of A in a bulk change", async () => {
    const { rows, error } = await call("dc_task_bulk", OWN_ANSWERS.dc_task_bulk(), callers[who]);
    if (error) return expect(error.message).toBe("Only team members can update tasks.");
    expect(rows[0].dc_task_bulk).toEqual([{ task_id: a.task.id, ok: false, error: "Task not found.", previous: null }]);
  });
});

test("the same calls do give something to the admin of A, so the tests above mean something", async () => {
  const { rows } = await call("dc_crm_find_duplicates", CALLS.dc_crm_find_duplicates(), a.admin);
  expect(rows.map(({ kind }) => kind).sort()).toEqual(["client", "lead"]);
  expect((await call("dc_fetch_shoot_busy_slots", [DAY, DAY], a.admin)).rows).toHaveLength(1);
  expect((await call("dc_crm_pick_owner", CALLS.dc_crm_pick_owner(), a.admin)).rows[0].dc_crm_pick_owner).toBe(a.member.id);
  expect((await call("dc_crm_fallback_owner", [a.id], a.admin)).rows[0].dc_crm_fallback_owner).toBe(a.adminMember.id);
  expect((await call("dc_fetch_admins", [], a.clientLogin)).rows).toEqual([{ id: a.adminMember.id, member_name: "Admin of a" }]);
  expect((await call("dc_task_reschedule", CALLS.dc_task_reschedule(), a.admin)).error).toBeUndefined();
});

test("a task of another organisation answers like one that does not exist", async () => {
  for (const name of ["dc_task_reschedule", "dc_task_transition", "dc_task_add_dependency"]) {
    const [, ...others] = CALLS[name]();
    const theirs = await call(name, CALLS[name](), callers.admin);
    const unknown = await call(name, [crypto.randomUUID(), ...others], callers.admin);
    expect(theirs.error.message).toBe(unknown.error.message);
  }
});

test("the Meetings page can sort by when a meeting starts, in the morning before the afternoon", async () => {
  await runAs(db, a.admin, async (tx) => {
    const add = (title, from_time, from_date = "2031-05-01") =>
      insert(tx, "dc_lead_meetings", { lead_id: a.lead.id, title, from_date, from_time, to_date: from_date, to_time: "11:00 PM", venue: "online" });
    await add("afternoon", "1:00 PM");
    await add("morning", "9:30 AM");
    await add("late morning", "10:00 AM");
    await add("the day before", "8:00 PM", "2031-04-30");
    const { rows } = await tx.query(
      "select title from public.dc_lead_meetings where from_date > '2031-01-01' order by dc_lead_meetings.dc_meeting_starts_at");
    expect(rows.map(({ title }) => title)).toEqual(["the day before", "morning", "late morning", "afternoon"]);
  });
});

test("everybody reads and counts only their own notifications", async () => {
  const { rows } = await db.query("select recipient_id, count(*)::int as count from public.dc_notifications group by 1");
  const countOf = (memberId) => rows.find((row) => row.recipient_id === memberId)?.count ?? 0;
  expect(countOf(a.member.id)).toBeGreaterThan(0);
  const read = async (login) => (await tryAs(db, login, "select distinct recipient_id, recipient_client_id from public.dc_notifications")).rows;
  expect(await read(a.memberLogin)).toEqual([{ recipient_id: a.member.id, recipient_client_id: null }]);
  expect((await read(a.admin)).every((row) => row.recipient_id === a.adminMember.id)).toBe(true);
  expect(await read(a.clientLogin)).toEqual([{ recipient_id: null, recipient_client_id: a.client.id }]);
});

test("two leads of one organisation can be put together, and its history says so", async () => {
  await runAs(db, callers.admin, async (tx) => {
    const kept = await insert(tx, "dc_leads", { name: "Kept" });
    const other = await insert(tx, "dc_leads", { name: "Other" });
    await tx.query("select public.dc_crm_merge_leads($1, $2, '{}')", [kept.id, other.id]);
    const { rows } = await tx.query("select entity_id from public.dc_audit_log where field = 'merged'");
    expect(rows).toEqual([{ entity_id: kept.id }]);
  });
});

describe("converting a lead of their own", () => {
  const convert = (tx, lead, client, project = null, existing = null) =>
    getOne(tx, "select public.dc_convert_lead_to_client($1, $2, $3, $4) as id", [lead.id, client, project, existing]);
  const inB = (work) =>
    runAs(db, callers.admin, async (tx) =>
      work(tx, await insert(tx, "dc_leads", { name: "Own lead", stage: "won", expected_value_monthly: 1 })));

  test("never changes an existing client of A", async () => {
    await expect(inB((tx, lead) => convert(tx, lead, {}, null, a.client.id))).rejects.toThrow("Client not found.");
  });

  test("never takes a person of A as account owner or project manager", async () => {
    await expect(inB((tx, lead) => convert(tx, lead, { client_name: "X", account_owner_id: a.member.id }))).rejects.toThrow("Not found.");
    const project = { type: "social", project_name: "P", manager_id: a.member.id };
    await expect(inB((tx, lead) => convert(tx, lead, { client_name: "X" }, project))).rejects.toThrow("Not found.");
  });

  test("puts the client, the project and its admins in B", async () => {
    const { id } = await inB(async (tx, lead) => {
      const me = await getOne(tx, "select public.dc_current_team_member_id() as id");
      return convert(tx, lead, { client_name: "New" }, { type: "website", project_name: "P", manager_id: me.id });
    });
    const saved = await getOne(db, "select c.organisation_id = p.organisation_id as same, c.organisation_id <> $2 as own from public.dc_clients c join public.dc_dev_projects p on p.client_id = c.id where c.id = $1", [id, a.id]);
    expect(saved).toEqual({ same: true, own: true });
  });
});
