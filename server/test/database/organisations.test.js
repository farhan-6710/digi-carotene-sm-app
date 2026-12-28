import { beforeEach, describe, expect, test } from "vitest";
import { fillOrganisation, makeOrganisation, register, SHOOT } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, signUp, tryAs } from "./testDatabase";

const EMAIL_IN_USE = "This email is already in use. Use another one.";
const HAS_ONE = "You already belong to an organisation.";

const db = await makeDatabase();
const create = (login, name = "New agency", person = "Owner") =>
  runAs(db, login, (tx) => getOne(tx, "select public.dc_create_organisation($1, $2) as id", [name, person]));
const pause = (id, isActive = false) => db.query("update public.dc_organisations set is_active = $2 where id = $1", [id, isActive]);
const as = (login, sql, values) => runAs(db, login, (tx) => getOne(tx, sql, values));

// Names that no other test uses
let number = 0;
let a;
let b;
beforeEach(async () => {
  number += 1;
  a = await makeOrganisation(db, `a${number}`);
  b = await makeOrganisation(db, `b${number}`);
});

describe("creating an organisation", () => {
  test("makes the person its admin, with the starting data", async () => {
    const login = await signUp(db, " Owner@New.test ");
    const { id } = await create(login, " New agency ", " Owner ");

    expect(await getOne(db, "select organisation_name, task_prefix, last_task_number, is_active from public.dc_organisations where id = $1", [id]))
      .toEqual({ organisation_name: "New agency", task_prefix: "TASK", last_task_number: 0, is_active: true });
    expect(await as(login, "select member_name, email, public.dc_is_admin() as is_admin, public.dc_current_organisation_id() as id from public.dc_team_members"))
      .toEqual({ member_name: "Owner", email: "owner@new.test", is_admin: true, id });
    expect(await as(login, `select (select count(*)::int from public.dc_roles) as roles,
      (select count(*)::int from public.dc_crm_picklists) as picklists, (select count(*)::int from public.dc_crm_settings) as settings`))
      .toEqual({ roles: 6, picklists: 47, settings: 1 });
  });

  test("needs a confirmed email and both names", async () => {
    await expect(create(await signUp(db, `x${number}@test.test`, { confirmed: false }))).rejects.toThrow("Confirm your email first.");
    const login = await signUp(db, `y${number}@test.test`);
    await expect(create(login, " ")).rejects.toThrow("Organisation name is required.");
    await expect(create(login, "Agency", null)).rejects.toThrow("Your name is required.");
  });

  test("is refused for everyone who has access already, also while paused or switched off", async () => {
    await expect(create(a.admin)).rejects.toThrow(HAS_ONE);
    await expect(create(a.memberLogin)).rejects.toThrow(HAS_ONE);
    await db.query("update public.dc_clients set is_active = false where id = $1", [a.client.id]);
    await expect(create(a.clientLogin)).rejects.toThrow(HAS_ONE);
    await pause(a.id);
    await expect(create(a.admin)).rejects.toThrow(HAS_ONE);
  });

  test("a second click makes no second organisation", async () => {
    const login = await signUp(db, `twice${number}@test.test`);
    await create(login, `Twice ${number}`);
    await expect(create(login, `Twice ${number}`)).rejects.toThrow(HAS_ONE);
    expect(await getOne(db, "select count(*)::int as n from public.dc_organisations where organisation_name = $1", [`Twice ${number}`])).toEqual({ n: 1 });
  });

  test("two organisations can have the same name", async () => {
    await create(await signUp(db, `one${number}@test.test`), "Same name");
    await create(await signUp(db, `two${number}@test.test`), "Same name");
  });

  test("someone who was added elsewhere in the meantime has that organisation", async () => {
    const email = `invited${number}@test.test`;
    const login = await signUp(db, email);
    await runAs(db, a.admin, (tx) => insert(tx, "dc_clients", { client_name: "Invited", email }));
    await expect(create(login)).rejects.toThrow(HAS_ONE);
  });

  test("waits for others who use the same email, with one lock for each email", async () => {
    const countLocks = (tx) => getOne(tx, "select count(*)::int as n from pg_locks where locktype = 'advisory'");
    const login = await signUp(db, `lock${number}@test.test`);
    await runAs(db, login, async (tx) => {
      await tx.query("select public.dc_create_organisation('A', 'B')");
      expect(await countLocks(tx)).toEqual({ n: 1 });
    });
    await runAs(db, a.admin, async (tx) => {
      await insert(tx, "dc_clients", { client_name: "C", email: `client-lock${number}@test.test` });
      expect(await countLocks(tx)).toEqual({ n: 1 });
    });
  });
});

describe("emails", () => {
  const addMember = (org, email) => runAs(db, org.admin, (tx) => insert(tx, "dc_team_members", { member_name: "N", email, role_id: org.role.id }));
  const addClient = (org, email) => runAs(db, org.admin, (tx) => insert(tx, "dc_clients", { client_name: "N", email }));

  test("an email in use is refused in both lists, here and in another organisation", async () => {
    for (const org of [a, b]) {
      for (const email of [a.member.email, ` ${a.client.email.toUpperCase()} `]) {
        await expect(addMember(org, email)).rejects.toThrow(EMAIL_IN_USE);
        await expect(addClient(org, email)).rejects.toThrow(EMAIL_IN_USE);
      }
    }
    expect(await as(a.clientLogin, "select public.dc_current_profile_client_id() as id")).toEqual({ id: a.client.id });
  });

  test("an email can't be changed to one in use, and saving without a change works", async () => {
    const change = (table, id, email) => runAs(db, b.admin, (tx) => tx.query(`update public.${table} set email = $2 where id = $1`, [id, email]));
    await expect(change("dc_team_members", b.member.id, a.client.email)).rejects.toThrow(EMAIL_IN_USE);
    await expect(change("dc_clients", b.client.id, b.member.email)).rejects.toThrow(EMAIL_IN_USE);
    await change("dc_clients", b.client.id, b.client.email);
    await change("dc_clients", b.client.id, null);
  });

  test("an email is free again after the person is deleted", async () => {
    const email = `free${number}@test.test`;
    const { id } = await addClient(a, email);
    await runAs(db, a.admin, (tx) => tx.query("delete from public.dc_clients where id = $1", [id]));
    await addMember(b, email);
  });
});

describe("the login of a person", () => {
  const changeLoginEmail = (login, email) => db.query("update auth.users set email = $2 where id = $1", [login, email]);
  const getLink = (login) => getOne(db, "select role, team_member_id, client_id from public.dc_profiles where id = $1", [login]);
  const add = (org, table, name, email) =>
    runAs(db, org.admin, (tx) => insert(tx, table, { [name]: "N", email, ...(name === "member_name" && { role_id: org.role.id }) }));
  const LISTS = [["dc_team_members", "member_name"], ["dc_clients", "client_name"]];

  test.each(LISTS)("stays in its organisation when another one adds its new email to %s", async (table, name) => {
    // The admin is the only one of A
    for (const who of ["admin", "memberLogin", "clientLogin"]) {
      const before = await getLink(a[who]);
      const email = `new-${who}-${number}@test.test`;
      await changeLoginEmail(a[who], email);
      await add(b, table, name, email);
      await runAs(db, b.admin, (tx) => tx.query("select public.dc_link_profile_by_email($1)", [email]));
      expect(await getLink(a[who])).toEqual(before);
    }
    expect(await as(a.admin, "select public.dc_is_admin() as is_admin, public.dc_current_organisation_id() as id")).toEqual({ is_admin: true, id: a.id });
  });

  test("moves inside its own organisation as before", async () => {
    const email = `moved${number}@test.test`;
    await changeLoginEmail(a.clientLogin, email);
    const { id } = await add(a, ...LISTS[0], email);
    expect(await getLink(a.clientLogin)).toEqual({ role: "team", team_member_id: id, client_id: null });
  });

  test.each(LISTS)("of someone without an organisation is linked by adding the email to %s, before or after signing up", async (table, name) => {
    const getId = ({ team_member_id, client_id }) => team_member_id ?? client_id;
    const first = await signUp(db, `first${number}@test.test`);
    expect(getId(await getLink(first))).toBeNull();
    const firstRow = await add(a, table, name, `first${number}@test.test`);
    expect(getId(await getLink(first))).toBe(firstRow.id);

    const laterRow = await add(a, table, name, `later${number}@test.test`);
    expect(getId(await getLink(await signUp(db, `later${number}@test.test`)))).toBe(laterRow.id);
  });

  test("can join another organisation after it left the first", async () => {
    const email = b.member.email;
    await runAs(db, b.admin, (tx) => tx.query("update public.dc_team_members set email = $2 where id = $1", [b.member.id, `other${number}@test.test`]));
    const { id } = await add(a, ...LISTS[1], email);
    expect(await getLink(b.memberLogin)).toEqual({ role: "client", team_member_id: null, client_id: id });
  });
});

describe("the organisation itself", () => {
  test("only admins change its details, and nobody its task numbers or pause", async () => {
    const change = (login, column, value) =>
      tryAs(db, login, `update public.dc_organisations set ${column} = $1`, [value]);
    expect((await change(a.admin, "phone", "1")).affectedRows).toBe(1);
    expect((await change(a.memberLogin, "phone", "1")).affectedRows).toBe(0);
    expect((await change(a.clientLogin, "phone", "1")).affectedRows).toBe(0);
    for (const [column, value] of [["is_active", false], ["task_prefix", "DC"], ["last_task_number", 5], ["id", b.id]]) {
      expect((await change(a.admin, column, value)).error.code, column).toBe("42501");
    }
  });

  test("nobody adds or deletes one directly", async () => {
    expect((await tryAs(db, a.admin, "insert into public.dc_organisations (organisation_name) values ('X')")).error.code).toBe("42501");
    expect((await tryAs(db, a.admin, "delete from public.dc_organisations")).error.code).toBe("42501");
  });

  test("its team and clients read the keys, only admins write them", async () => {
    const READ = "select meta_key from public.dc_organisation_keys";
    for (const login of [a.admin, a.memberLogin, a.clientLogin]) expect(await as(login, READ)).toEqual({ meta_key: `key of a${number}` });
    const SAVE = `insert into public.dc_organisation_keys (google_ads_key) values ('new')
      on conflict (organisation_id) do update set google_ads_key = excluded.google_ads_key`;
    expect((await tryAs(db, a.admin, SAVE)).affectedRows).toBe(1);
    for (const login of [a.memberLogin, a.clientLogin]) {
      expect((await tryAs(db, login, SAVE)).error.code).toBe("42501");
      expect((await tryAs(db, login, "delete from public.dc_organisation_keys")).affectedRows).toBe(0);
    }
  });

  test("each has its own last admin", async () => {
    const LAST = "This is the only admin. Make someone else an admin first.";
    await expect(runAs(db, a.admin, (tx) => tx.query("update public.dc_team_members set role_id = $1 where id = $2", [a.role.id, a.adminMember.id])))
      .rejects.toThrow(LAST);
    await expect(db.query("delete from public.dc_team_members where id = $1", [a.adminMember.id])).rejects.toThrow();
    const login = await signUp(db, `alone${number}@test.test`);
    await create(login);
    await expect(runAs(db, login, (tx) => tx.query("delete from public.dc_team_members"))).rejects.toThrow(LAST);
  });
});

describe("a paused organisation", () => {
  const READS = ["dc_organisations", "dc_clients", "dc_tasks", "dc_team_members", "dc_roles", "dc_organisation_keys", "dc_team_todos", "dc_notifications"];

  test("hides everything from its team and clients, and gives all of it back", async () => {
    const count = async (login) => {
      const counts = [];
      for (const table of READS) counts.push((await as(login, `select count(*)::int as n from public.${table}`)).n);
      return counts;
    };
    const logins = [a.admin, a.memberLogin, a.clientLogin];
    const before = await Promise.all(logins.map(count));
    await pause(a.id);
    for (const login of logins) {
      expect(await count(login)).toEqual(READS.map(() => 0));
      expect(await as(login, `select public.dc_current_organisation_id() as organisation, public.dc_current_team_member_id() as member,
        public.dc_current_profile_client_id() as client, public.dc_is_team_profile() as is_team, public.dc_is_admin() as is_admin,
        public.dc_permission('tasks', 'read') as permission, public.dc_is_organisation_paused() as is_paused`))
        .toEqual({ organisation: null, member: null, client: null, is_team: false, is_admin: false, permission: null, is_paused: true });
    }
    expect((await tryAs(db, a.admin, "insert into public.dc_clients (client_name) values ('X')")).error).toBeDefined();

    await pause(a.id, true);
    expect(await Promise.all(logins.map(count))).toEqual(before);
  });

  test("says that it is paused only to its own people", async () => {
    await pause(a.id);
    const PAUSED = "select public.dc_is_organisation_paused() as is_paused";
    expect(await as(b.admin, PAUSED)).toEqual({ is_paused: false });
    expect(await as(await signUp(db, `nobody${number}@test.test`), PAUSED)).toEqual({ is_paused: false });
  });

  test("closes its share links", async () => {
    const open = (kind) => as(null, `select public.dc_fetch_shared_${kind}($1) as page`, [`${kind === "project" ? "project" : "plan"}-of-a${number}`]);
    await db.query("update public.dc_organisations set email = 'hello@a.test' where id = $1", [a.id]);
    for (const kind of ["project", "production_plan"]) {
      const { page } = await open(kind);
      expect(page.organisation).toEqual({ organisation_name: `a${number}`, email: "hello@a.test", logo_url: null });
      expect(page.client.client_name).toBe(`Client of a${number}`);
    }
    await pause(a.id);
    for (const kind of ["project", "production_plan"]) expect((await open(kind))?.page ?? null).toBeNull();
  });

  test("gets no morning notifications", async () => {
    await db.query("update public.dc_tasks set due_at = now() where id in ($1, $2)", [a.task.id, b.task.id]);
    await pause(a.id);
    await db.query("select public.dc_notify_due_tasks()");
    const { rows } = await db.query("select task_id from public.dc_notifications where type = 'task_due' and task_id in ($1, $2)", [a.task.id, b.task.id]);
    expect(rows).toEqual([{ task_id: b.task.id }]);
  });
});

describe("two organisations side by side", () => {
  test("each opens its own task with the same key", async () => {
    for (const org of [a, b]) {
      const { rows } = await runAs(db, org.admin, (tx) => tx.query("select id from public.dc_tasks where key = 'TASK-1'"));
      expect(rows).toEqual([{ id: org.task.id }]);
    }
  });

  test("each counts its own tasks, and a key that was sent never counts", async () => {
    expect([a.task.key, a.devTask.key, b.task.key]).toEqual(["TASK-1", "TASK-2", "TASK-1"]);
    const add = (values) =>
      runAs(db, a.admin, (tx) => insert(tx, "dc_tasks", {
        title: "T", created_by_team_member_id: a.adminMember.id, due_at: "2030-01-01", sm_project_id: a.smProject.id, ...values }));
    expect((await add({ key: "TASK-900" })).key).toBe("TASK-5");
    await db.query("update public.dc_organisations set task_prefix = 'AB' where id = $1", [a.id]);
    const task = await add({});
    expect(task.key).toBe("AB-6");
    await runAs(db, a.admin, (tx) => tx.query("update public.dc_tasks set key = 'AB-1', title = 'New' where id = $1", [task.id]));
    expect(await getOne(db, "select key, title from public.dc_tasks where id = $1", [task.id])).toEqual({ key: "AB-6", title: "New" });
  });

  test("each has its own names of roles, picklist values and connected accounts", async () => {
    // makeOrganisation gave both the same ones. Twice in one organisation is still refused
    for (const sql of [
      "insert into public.dc_roles (name) values (' EVERYTHING ')",
      "insert into public.dc_crm_picklists (type, key, label) values ('source', 'other', 'Other')",
      "insert into public.dc_growth_ad_accounts (account_name, ad_account_id) values ('B', 'act_1')",
      "insert into public.dc_growth_organic_accounts (platform, account_name, account_id) values ('instagram', 'B', 'ig_1')",
    ]) expect((await tryAs(db, a.admin, sql)).error.code, sql).toBe("23505");
  });

  test("both book the same time, but one of them not twice", async () => {
    const { error } = await tryAs(db, a.clientLogin,
      "insert into public.dc_shoot_bookings (client_id, shoot_date, start_time, end_time) values ($1, $2, '12:15', '13:00')", [a.client.id, SHOOT.shoot_date]);
    expect(error.code).toBe("23P01");
  });

  test("a new lead goes to a person of its own organisation", async () => {
    expect(a.lead.owner_id).toBe(a.member.id);
    expect(b.lead.owner_id).toBe(b.member.id);
    await db.query("delete from public.dc_assignment_rules where id = $1", [b.rule.id]);
    expect((await runAs(db, b.admin, (tx) => insert(tx, "dc_leads", { name: "L" }))).owner_id).toBe(b.adminMember.id);
  });

  test("the history knows the organisation, also of what the owner deletes without a login", async () => {
    await db.query("delete from public.dc_leads where id = $1", [a.lead.id]);
    await db.query("update public.dc_clients set lifecycle = 'paused' where id = $1", [b.client.id]);
    const getHistory = (id, field) =>
      getOne(db, "select organisation_id, actor_id from public.dc_audit_log where entity_id = $1 and field = $2", [id, field]);
    expect(await getHistory(a.lead.id, "purged")).toEqual({ organisation_id: a.id, actor_id: null });
    expect(await getHistory(b.client.id, "lifecycle")).toEqual({ organisation_id: b.id, actor_id: null });
  });

  test("a row can't be moved to another organisation, or made for one", async () => {
    expect((await tryAs(db, a.admin, "update public.dc_clients set organisation_id = $1", [b.id])).error.code).toBe("42501");
    expect((await tryAs(db, a.admin, "insert into public.dc_clients (client_name, organisation_id) values ('X', $1)", [b.id])).error.code).toBe("42501");
  });

  test("a person of another organisation can't be named with full rights either", async () => {
    const set = (sql, values) => db.query(sql, values);
    await expect(set("update public.dc_tasks set reviewer_id = $1 where id = $2", [b.member.id, a.task.id])).rejects.toThrow("Not found.");
    await expect(set("update public.dc_lead_meetings set attendee_ids = array[$1::uuid, $2::uuid] where lead_id = $3", [a.member.id, b.member.id, a.lead.id]))
      .rejects.toThrow("Not found.");
    await expect(set("update public.dc_task_comments set parent_comment_id = $1 where id = $2", [b.comment.id, a.answer.id])).rejects.toThrow("Not found.");
    // Someone who was deleted stays in a list, and the row can still be saved
    await set("update public.dc_assignment_rules set member_ids = array[$1::uuid, $2::uuid] where id = $3", [crypto.randomUUID(), a.member.id, a.rule.id]);
  });
});

describe("notifications with several organisations", () => {
  const getNew = async (type, column, id) => {
    const { rows } = await db.query(`select recipient_id from public.dc_notifications where type = $1 and ${column} = $2 order by 1`, [type, id]);
    return rows.map(({ recipient_id }) => recipient_id);
  };

  test("a new member of a plan is told, an admin on a plan is not", async () => {
    const join = (name, role_id) =>
      runAs(db, a.admin, async (tx) => {
        const person = await insert(tx, "dc_team_members", { member_name: name, email: `${name}${number}@test.test`, role_id });
        await insert(tx, "dc_production_plan_team_members", { production_plan_id: a.plan.id, member_id: person.id });
        return person.id;
      });
    const colleague = await join("colleague", a.role.id);
    const secondAdmin = await join("second-admin", a.adminMember.role_id);
    const told = await getNew("plan_assigned", "production_plan_id", a.plan.id);
    expect(told).toContain(colleague);
    expect(told).not.toContain(secondAdmin);
  });

  test("the last approval tells the people of the plan", async () => {
    const APPROVE = "update public.dc_production_plan_items set manager_approval = 'approved', shoot_incharge_approval = 'approved' where id = $1";
    await runAs(db, a.admin, (tx) => tx.query(APPROVE, [a.item.id]));
    await runAs(db, a.clientLogin, (tx) => tx.query("update public.dc_production_plan_items set client_approval = 'approved' where id = $1", [a.item.id]));
    expect(await getNew("plan_approved", "production_plan_id", a.plan.id)).toEqual([a.adminMember.id, a.member.id].sort());
  });

  test("a booked shoot tells only people of the same organisation", async () => {
    expect(await getNew("shoot_booked", "shoot_booking_id", a.shoot.id)).toEqual([a.adminMember.id, a.member.id].sort());
  });
});

describe("contact with a lead", () => {
  const getFirstContact = async (lead) =>
    (await getOne(db, "select first_contacted_at from public.dc_leads where id = $1", [lead.id])).first_contacted_at;

  test.each(["dc_lead_calls", "dc_lead_meetings"])("the first completed one in %s counts, a planned one does not", async (table) => {
    expect(await getFirstContact(a.lead)).toBeNull();
    const complete = () => runAs(db, a.admin, (tx) => tx.query(`update public.${table} set status = 'completed' where lead_id = $1`, [a.lead.id]));
    await complete();
    const first = await getFirstContact(a.lead);
    expect(first).toBeInstanceOf(Date);
    await complete();
    expect(await getFirstContact(a.lead)).toEqual(first);
  });

  test("a note is no contact", async () => {
    await runAs(db, a.admin, (tx) => insert(tx, "dc_lead_notes", { lead_id: a.lead.id, body: "N" }));
    expect(await getFirstContact(a.lead)).toBeNull();
  });
});

describe("the forms of the website", () => {
  const send = (login, email) =>
    runAs(db, login, (tx) => getOne(tx, "select public.submit_website_lead('website_contact_page', 'Visitor', $1, p_details => '{\"budget\": \"1\"}') as answer", [email]));
  const useForWebsite = (org) => db.query("update public.dc_organisations set task_prefix = case when id = $1 then 'DC' else 'TASK' end", [org.id]);

  test("become leads of Digi Carotene, with an owner, a note and a history, also with a login of another organisation", async () => {
    await useForWebsite(a);
    for (const [index, login] of [null, b.admin, a.memberLogin].entries()) {
      const email = `visitor${number}-${index}@test.test`;
      expect(await send(login, email)).toEqual({ answer: "ok" });
      expect(await send(login, email)).toEqual({ answer: "ok" });
      const { rows } = await db.query(
        `select l.organisation_id, l.owner_id, l.created_by, (select count(*)::int from public.dc_lead_notes where lead_id = l.id) as notes,
           (select organisation_id from public.dc_audit_log where entity_id = l.id and field = 'created') as history
         from public.dc_leads l where email = $1`, [email]);
      expect(rows).toEqual([{ organisation_id: a.id, owner_id: a.member.id, created_by: null, notes: 1, history: a.id }]);
    }
  });

  test("count only their own leads for the limit and for the same person", async () => {
    await useForWebsite(a);
    const email = `same${number}@test.test`;
    await runAs(db, b.admin, async (tx) => {
      for (let index = 0; index < 25; index += 1) await insert(tx, "dc_leads", { name: "L", email, source_detail: "website_quote_form" });
    });
    await send(null, email);
    expect(await getOne(db, "select count(*)::int as n from public.dc_leads where email = $1 and organisation_id = $2", [email, a.id])).toEqual({ n: 1 });
    for (let index = 1; index < 20; index += 1) await send(null, `many${number}-${index}@test.test`);
    await expect(send(null, `many${number}@test.test`)).rejects.toThrow("rate_limited");
  });

  test("are refused in a database without Digi Carotene", async () => {
    await db.query("update public.dc_organisations set task_prefix = 'TASK'");
    await expect(send(null, "v@test.test")).rejects.toThrow("not_available");
  });
});

test("the upserts of the server still find their rows", async () => {
  const saveTwice = (login, sql, values) => runAs(db, login, async (tx) => { await tx.query(sql, values); await tx.query(sql, values); });
  await saveTwice(a.admin, `insert into public.dc_growth_organic_profiles (organic_account_id, instagram_id, username) values ($1, 'ig_1', 'brand')
    on conflict (organic_account_id) do update set username = excluded.username`, [a.organicAccount.id]);
  // A client updates the numbers of their own account
  await saveTwice(a.clientLogin, `insert into public.dc_growth_campaign_daily_metrics (ad_account_id, campaign_id, campaign_name, status, metric_date)
    values ($1, 'c1', 'New', 'Active', '2026-12-01') on conflict (ad_account_id, campaign_id, metric_date) do update set campaign_name = excluded.campaign_name`, [a.adAccount.id]);
  await saveTwice(a.admin, `insert into public.dc_crm_user_preferences (team_member_id, lead_columns) values ($1, '{city}')
    on conflict (team_member_id) do update set lead_columns = excluded.lead_columns`, [a.adminMember.id]);
  await saveTwice(a.memberLogin, `insert into public.dc_task_comment_reads (task_id, team_member_id) values ($1, $2)
    on conflict (task_id, team_member_id) do update set last_read_at = now()`, [a.task.id, a.member.id]);
});

test("a second fill of the same database works, so nothing is unique by accident", async () => {
  const { admin } = await register(db, `c${number}`);
  await fillOrganisation(db, `c${number}`, admin);
});
