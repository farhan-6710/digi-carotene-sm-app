import { beforeEach, describe, expect, test } from "vitest";
import { makeOrganisation, register } from "./fillOrganisation";
import { getOne, makeDatabase, runAs, signUp, tryAs } from "./testDatabase";

const db = await makeDatabase();
const LIST = "select * from public.dc_fetch_organisations()";
const PAUSE = "select public.dc_set_organisation_active($1, $2) as saved";
const NOT_ALLOWED = "42501";

// The owner of the app is the admin of an organisation of their own. A and B are two others
let number = 0;
let own;
let a;
let b;
const setMark = (login, isOwner = true) => db.query("update public.dc_profiles set is_app_owner = $2 where id = $1", [login, isOwner]);

beforeEach(async () => {
  number += 1;
  await db.query("update public.dc_profiles set is_app_owner = false");
  own = await register(db, `own${number}`);
  a = await makeOrganisation(db, `a${number}`);
  b = await makeOrganisation(db, `b${number}`);
  await setMark(own.admin);
});

const pause = (login, id, isActive = false) => runAs(db, login, (tx) => getOne(tx, PAUSE, [id, isActive]));
const isActive = async (id) => (await getOne(db, "select is_active from public.dc_organisations where id = $1", [id])).is_active;

// Everyone who is not the owner of the app
const LOGINS = {
  guest: () => null,
  "someone without access": () => signUp(db, `nobody${number}@test.test`),
  client: () => a.clientLogin,
  member: () => a.memberLogin,
  admin: () => a.admin,
  "admin of another organisation": () => b.admin,
};
const OTHERS = Object.keys(LOGINS);

describe("the mark of the owner of the app", () => {
  test("is on nobody who signs up", async () => {
    const login = await signUp(db, `new${number}@test.test`);
    expect(await getOne(db, "select is_app_owner from public.dc_profiles where id = $1", [login])).toEqual({ is_app_owner: false });
  });

  test.each([...OTHERS, "owner"])("can't be set or taken away by a login: %s", async (who) => {
    const login = who === "owner" ? own.admin : await LOGINS[who]();
    for (const sql of [
      "update public.dc_profiles set is_app_owner = true",
      "update public.dc_profiles set is_app_owner = false",
      "delete from public.dc_profiles",
      "insert into public.dc_profiles (id, is_app_owner) values (gen_random_uuid(), true)",
    ]) expect((await tryAs(db, login, sql)).error?.code, sql).toBe(NOT_ALLOWED);
  });

  test("is only read by the functions of the database, never written", async () => {
    const { rows } = await db.query(
      "select proname from pg_proc where pronamespace = 'public'::regnamespace and prosrc like '%is_app_owner%' order by 1");
    // Who adds one here: it must not write the mark
    expect(rows.map(({ proname }) => proname)).toEqual([
      "dc_fetch_organisations", "dc_has_app_owner", "dc_is_app_owner", "dc_set_organisation_active"]);
  });

  test("of someone else is not shown", async () => {
    expect((await tryAs(db, a.admin, "select id from public.dc_profiles where is_app_owner")).rows).toEqual([]);
  });

  test("has helpers that nobody can call", async () => {
    for (const sql of ["select public.dc_is_app_owner()", `select public.dc_has_app_owner('${own.id}')`]) {
      for (const login of [null, a.admin, own.admin]) expect((await tryAs(db, login, sql)).error.code).toBe(NOT_ALLOWED);
    }
  });
});

describe("the list of all organisations", () => {
  test("counts people and clients, and shows nothing else", async () => {
    await db.query("update public.dc_organisations set email = 'hello@a.test' where id = $1", [a.id]);
    const { rows } = await tryAs(db, own.admin, LIST);
    const { n } = await getOne(db, "select count(*)::int as n from public.dc_organisations");
    expect(rows).toHaveLength(n);
    expect(rows.find(({ id }) => id === a.id)).toEqual({
      id: a.id, organisation_name: `a${number}`, email: "hello@a.test", created_at: expect.any(Date), is_active: true, member_count: 2, client_count: 1,
    });
    expect(rows.find(({ id }) => id === own.id)).toMatchObject({ member_count: 1, client_count: 0 });
  });

  test.each(OTHERS)("gives nothing to: %s", async (who) => {
    const { rows, error } = await tryAs(db, await LOGINS[who](), LIST);
    expect(rows ?? error.code).toEqual(who === "guest" ? NOT_ALLOWED : []);
  });

  test("opens nothing else: its owner still reads only the rows of their own organisation", async () => {
    for (const table of ["dc_clients", "dc_leads", "dc_tasks", "dc_organisation_keys", "dc_team_members"]) {
      expect((await tryAs(db, own.admin, `select 1 from public.${table} where organisation_id <> $1`, [own.id])).rows, table).toEqual([]);
    }
    expect((await tryAs(db, own.admin, "select id from public.dc_organisations")).rows).toEqual([{ id: own.id }]);
  });
});

describe("pausing", () => {
  test("is for the owner of the app, who can open it again", async () => {
    expect(await pause(own.admin, a.id)).toEqual({ saved: true });
    expect([await isActive(a.id), await isActive(b.id)]).toEqual([false, true]);
    expect(await pause(own.admin, a.id, true)).toEqual({ saved: true });
    expect(await isActive(a.id)).toBe(true);
  });

  test.each(OTHERS)("is refused for: %s", async (who) => {
    const login = await LOGINS[who]();
    for (const id of [a.id, b.id, own.id]) {
      const check = (tx) => getOne(tx, "select is_active from public.dc_organisations where id = $1", [id]);
      const { rows, error, checked } = await tryAs(db, login, PAUSE, [id, false], { check });
      expect(rows ?? error.code).toEqual(who === "guest" ? NOT_ALLOWED : [{ saved: false }]);
      expect(checked).toEqual({ is_active: true });
    }
  });

  test("can't be ended by an admin of the paused organisation", async () => {
    await pause(own.admin, a.id);
    expect(await pause(a.admin, a.id, true)).toEqual({ saved: false });
    expect(await isActive(a.id)).toBe(false);
  });

  test("is refused for the own organisation, and answers false for one that does not exist", async () => {
    await expect(pause(own.admin, own.id)).rejects.toThrow("You can't pause your own organisation.");
    expect(await isActive(own.id)).toBe(true);
    expect(await pause(own.admin, crypto.randomUUID())).toEqual({ saved: false });
  });
});
