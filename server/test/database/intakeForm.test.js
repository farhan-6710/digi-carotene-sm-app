import { beforeEach, describe, expect, test } from "vitest";
import { makeOrganisation } from "./fillOrganisation";
import { getOne, makeDatabase, runAs, tryAs } from "./testDatabase";

// The public form of an organisation, called by a guest as our server does
const db = await makeDatabase();
const VISITOR = { name: " Visitor ", phone: "+91 98765 43210", email: " Visitor@Test.test ", company: "Shop", message: "Hello" };
let number = 0;
let a;
let b;
beforeEach(async () => {
  number += 1;
  a = await makeOrganisation(db, `a${number}`);
  b = await makeOrganisation(db, `b${number}`);
  await setForm(a, { is_form_on: true });
});

const setForm = (org, { is_form_on }) =>
  runAs(db, org.admin, (tx) => tx.query("update public.dc_crm_settings set is_form_on = $1", [is_form_on]));
const getToken = async (org) => (await getOne(db, "select form_token from public.dc_crm_settings where organisation_id = $1", [org.id])).form_token;
const send = (token, answers = null) =>
  runAs(db, null, async (tx) => (await getOne(tx, "select public.dc_intake_form($1, $2) as shown", [token, answers])).shown);
const getLeads = async (org) =>
  (await db.query("select * from public.dc_leads where organisation_id = $1 and source = 'website_form'", [org.id])).rows;

describe("the public form", () => {
  test("shows the name, email and logo of its organisation, and nothing else", async () => {
    expect(await send(await getToken(a))).toEqual({ organisation_name: a.name, email: null, logo_url: null });
    expect(await getLeads(a)).toEqual([]);
  });

  test("makes a lead of that organisation, with an owner by the rules, a note and a notification", async () => {
    await send(await getToken(a), VISITOR);
    const [lead, ...others] = await getLeads(a);
    expect(others).toEqual([]);
    expect(lead).toMatchObject({
      name: "Visitor", email: "visitor@test.test", phone_e164: "+919876543210", company: "Shop", stage: "new",
      owner_id: a.member.id, created_by: null,
    });
    expect(await getOne(db, "select body, author_id from public.dc_lead_notes where lead_id = $1", [lead.id]))
      .toEqual({ body: "Message from the form\nHello", author_id: null });
    expect(await getOne(db, "select recipient_id, actor_team_member_id from public.dc_notifications where lead_id = $1", [lead.id]))
      .toEqual({ recipient_id: a.member.id, actor_team_member_id: null });
    expect(await getLeads(b)).toEqual([]);
  });

  test("is off at first, and can't be told apart from an unknown link, an old link or a paused organisation", async () => {
    const oldToken = await getToken(a);
    expect(await send(await getToken(b), VISITOR)).toBeNull();
    expect(await send("unknown", VISITOR)).toBeNull();
    expect(await send(null, VISITOR)).toBeNull();

    await runAs(db, a.admin, (tx) => tx.query("update public.dc_crm_settings set form_token = gen_random_uuid()::text"));
    expect(await send(oldToken, VISITOR)).toBeNull();
    expect(await send(await getToken(a))).not.toBeNull();

    await db.query("update public.dc_organisations set is_active = false where id = $1", [a.id]);
    expect(await send(await getToken(a), VISITOR)).toBeNull();
    expect([...(await getLeads(a)), ...(await getLeads(b))]).toEqual([]);
  });

  test.each([
    [{ name: " " }, "Enter your name"],
    [{ name: "x".repeat(121) }, "Enter your name"],
    [{ phone: null, email: " " }, "Add a phone number or an email."],
    [{ phone: "12345" }, "Enter a valid phone number."],
    [{ phone: "9".repeat(16) }, "Enter a valid phone number."],
    [{ email: "visitor" }, "Enter a valid email address."],
    [{ email: `${"x".repeat(250)}@test.test` }, "Enter a valid email address."],
    [{ company: "x".repeat(201) }, "Write the company in at most 200 characters."],
    [{ message: "x".repeat(2001) }, "Write the message in at most 2000 characters."],
  ])("refuses %o", async (change, message) => {
    await expect(send(await getToken(a), { ...VISITOR, ...change })).rejects.toThrow(message);
    expect(await getLeads(a)).toEqual([]);
  });

  test("answers a bot like a person, and saves nothing", async () => {
    const token = await getToken(a);
    expect(await send(token, { ...VISITOR, topic: "Buy" })).toEqual(await send(token));
    expect(await getLeads(a)).toEqual([]);
  });

  test("keeps one lead for the same person, with the same answer", async () => {
    const token = await getToken(a);
    const first = await send(token, VISITOR);
    expect(await send(token, { ...VISITOR, phone: null })).toEqual(first);
    expect(await send(token, { ...VISITOR, email: null })).toEqual(first);
    expect(await getLeads(a)).toHaveLength(1);
  });

  test("stops after 20 leads in 10 minutes, also for someone who wrote before, and only in this organisation", async () => {
    const token = await getToken(a);
    const person = (index) => ({ name: "V", email: `v${index}@test.test` });
    for (let index = 0; index < 20; index += 1) await send(token, person(index));
    for (const index of [0, 20]) await expect(send(token, person(index))).rejects.toThrow("Too many tries.");
    expect(await getLeads(a)).toHaveLength(20);

    await setForm(b, { is_form_on: true });
    await send(await getToken(b), person(0));
    expect(await getLeads(b)).toHaveLength(1);
  });

  test("leaves the limit of the forms of the website alone", async () => {
    await db.query("update public.dc_organisations set task_prefix = case when id = $1 then 'DC' else 'TASK' end", [a.id]);
    await send(await getToken(a), VISITOR);
    await runAs(db, null, (tx) => tx.query("select public.submit_website_lead('website_contact_page', 'Visitor', 'visitor@test.test')"));
    expect(await getLeads(a)).toHaveLength(2);
  });
});

describe("who may switch it and change its link", () => {
  const change = "update public.dc_crm_settings set is_form_on = false, form_token = 'new'";

  test("only a role that may change the CRM settings, in its own organisation", async () => {
    expect((await tryAs(db, a.memberLogin, change)).affectedRows).toBe(1);
    expect((await tryAs(db, a.clientLogin, change)).affectedRows).toBe(0);
    const before = "update public.dc_roles set permissions = '{\"crmSettings\": {\"read\": \"all\"}}' where not is_admin";
    expect((await tryAs(db, a.memberLogin, change, [], { before })).affectedRows).toBe(0);
    expect((await tryAs(db, a.admin, `${change} where organisation_id = $1`, [b.id])).affectedRows).toBe(0);
    expect((await tryAs(db, a.clientLogin, "select form_token from public.dc_crm_settings")).rows).toEqual([]);
  });

  test("someone who is signed in can't call the form directly", async () => {
    expect((await tryAs(db, b.admin, "select public.dc_intake_form($1)", [await getToken(a)])).error.code).toBe("42501");
  });

  test("the notes of a form are read by the team only", async () => {
    await send(await getToken(a), VISITOR);
    const read = (login) => tryAs(db, login, "select 1 from public.dc_lead_notes where body like 'Message from the form%'");
    expect((await read(a.memberLogin)).rows).toHaveLength(1);
    for (const login of [a.clientLogin, b.admin]) expect((await read(login)).rows).toEqual([]);
  });
});
