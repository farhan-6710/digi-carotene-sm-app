import { beforeEach, describe, expect, test } from "vitest";
import { getTables } from "./catalog";
import { makeOrganisation, register } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, signUp, tryAs } from "./testDatabase";

const db = await makeDatabase();
const tables = await getTables(db);
const LIST = "select * from public.dc_fetch_organisations()";
const PAUSE = "select public.dc_set_organisation_active($1, $2) as saved";
const DELETE = "select public.dc_delete_organisation($1)";
const DELETE_FILES = "select public.dc_delete_organisation_files($1)";
const NOT_ALLOWED = "42501";
const ONLY_ADMINS = "Only an admin can delete the organisation.";
const WRONG_NAME = "The name is not the same. Type the exact name of your organisation.";
const NOT_IN_THE_APP = "This organisation can't be deleted in the app.";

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
const remove = (login, name) => runAs(db, login, (tx) => tx.query(DELETE, [name]));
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

// All rows of all tables, as text
async function getAllRows() {
  const all = {};
  for (const table of tables) {
    const { rows } = await db.query(`select to_jsonb(r)::text as row from public.${table} r order by 1`);
    all[table] = rows.map(({ row }) => row);
  }
  return all;
}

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
      "dc_fetch_organisations", "dc_has_app_owner", "dc_is_app_owner", "dc_organisation_to_delete", "dc_set_organisation_active"]);
  });

  test("of someone else is not shown", async () => {
    expect((await tryAs(db, a.admin, "select id from public.dc_profiles where is_app_owner")).rows).toEqual([]);
  });

  test("has helpers that nobody can call", async () => {
    for (const sql of ["select public.dc_is_app_owner()", `select public.dc_has_app_owner('${own.id}')`, "select public.dc_organisation_to_delete('a')"]) {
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

describe("deleting an organisation", () => {
  test("takes every row of it, and leaves all others exactly as they were", async () => {
    const before = await getAllRows();
    const c = await makeOrganisation(db, `c${number}`);
    const logins = [c.admin, c.memberLogin, c.clientLogin];
    await remove(c.admin, `c${number}`);
    const { dc_profiles, ...after } = await getAllRows();

    // Its people keep their login, without any access
    const isOfC = (row) => logins.includes(JSON.parse(row).id);
    const noAccess = { role: "user", client_id: null, team_member_id: null, is_app_owner: false };
    expect(dc_profiles.filter(isOfC).map((row) => JSON.parse(row))).toEqual(
      expect.arrayContaining(logins.map((id) => ({ id, ...noAccess }))));
    expect({ ...after, dc_profiles: dc_profiles.filter((row) => !isOfC(row)) }).toEqual(before);
  });

  test("ends what its people can reach, also with a login that is still open", async () => {
    await remove(a.admin, `a${number}`);
    for (const login of [a.admin, a.memberLogin, a.clientLogin]) {
      for (const table of tables.filter((name) => name !== "dc_profiles")) {
        expect((await tryAs(db, login, `select 1 from public.${table}`)).rows, table).toEqual([]);
      }
      const { rows } = await tryAs(db, login, "select public.dc_current_organisation_id() as id, public.dc_is_organisation_paused() as is_paused");
      expect(rows).toEqual([{ id: null, is_paused: false }]);
    }
    const shared = await runAs(db, null, (tx) => getOne(tx, "select public.dc_fetch_shared_project($1) as page", [`project-of-a${number}`]));
    expect(shared?.page ?? null).toBeNull();
  });

  test("lets its people create or join another one", async () => {
    await remove(a.admin, `a${number}`);
    const { id } = await runAs(db, a.admin, (tx) => getOne(tx, "select public.dc_create_organisation('Again', 'Admin') as id"));
    expect((await tryAs(db, a.admin, "select public.dc_current_organisation_id() as id")).rows).toEqual([{ id }]);
    await runAs(db, b.admin, (tx) => insert(tx, "dc_team_members", { member_name: "N", email: a.member.email, role_id: b.role.id }));
    expect((await tryAs(db, a.memberLogin, "select public.dc_current_organisation_id() as id")).rows).toEqual([{ id: b.id }]);
  });

  test("needs the exact name", async () => {
    for (const name of [`A${number}`, ` a${number}`, `b${number}`, "%", "", null]) {
      expect((await tryAs(db, a.admin, DELETE, [name])).error.message).toBe(WRONG_NAME);
    }
  });

  test.each(["guest", "someone without access", "client", "member"])("is refused for: %s", async (who) => {
    const { error } = await tryAs(db, await LOGINS[who](), DELETE, [`a${number}`]);
    if (who === "guest") expect(error.code).toBe(NOT_ALLOWED);
    else expect(error.message).toBe(ONLY_ADMINS);
  });

  test("takes only the own one when another has the same name, also for the owner of the app", async () => {
    await db.query("update public.dc_organisations set organisation_name = 'Same' where id in ($1, $2)", [a.id, b.id]);
    await remove(b.admin, "Same");
    expect((await db.query("select id from public.dc_organisations where id in ($1, $2)", [a.id, b.id])).rows).toEqual([{ id: a.id }]);
    await expect(remove(own.admin, "Same")).rejects.toThrow(WRONG_NAME);
  });

  test("is refused for the organisation of the owner of the app, for every admin of it", async () => {
    await expect(remove(own.admin, `own${number}`)).rejects.toThrow(NOT_IN_THE_APP);
    await setMark(a.memberLogin);
    await expect(remove(a.admin, `a${number}`)).rejects.toThrow(NOT_IN_THE_APP);
  });

  test("is refused for all while no owner of the app is marked", async () => {
    await setMark(own.admin, false);
    await expect(remove(a.admin, `a${number}`)).rejects.toThrow(NOT_IN_THE_APP);
  });

  test("takes the rows of its files first, so storage lets its admin remove the files and nobody else's", async () => {
    const paths = {};
    for (const [organisation, login] of [[a, a.admin], [b, b.admin]]) {
      paths[organisation.id] = `${organisation.id}/${organisation.file.id}`;
      await runAs(db, login, (tx) => tx.query(
        "insert into storage.objects (bucket_id, name, owner_id) values ('task-files', $1, auth.uid()::text)", [paths[organisation.id]]));
    }
    const removeObjects = "delete from storage.objects returning name";
    expect((await tryAs(db, a.admin, removeObjects)).rows).toEqual([]);
    const countFiles = () => getOne(db, "select count(*)::int as n from public.dc_task_files");
    const { n: before } = await countFiles();

    // A refused deletion takes no row, so the files stay too
    for (const [login, name, message] of [
      [a.admin, `b${number}`, WRONG_NAME],
      [a.memberLogin, `a${number}`, ONLY_ADMINS],
      [a.clientLogin, `a${number}`, ONLY_ADMINS],
      [own.admin, `own${number}`, NOT_IN_THE_APP],
    ]) await expect(runAs(db, login, (tx) => tx.query(DELETE_FILES, [name]))).rejects.toThrow(message);
    expect((await tryAs(db, null, DELETE_FILES, [`a${number}`])).error.code).toBe(NOT_ALLOWED);
    expect(await countFiles()).toEqual({ n: before });

    await runAs(db, a.admin, (tx) => tx.query(DELETE_FILES, [`a${number}`]));
    expect(await countFiles()).toEqual({ n: before - 2 });
    expect((await tryAs(db, a.admin, removeObjects)).rows).toEqual([{ name: paths[a.id] }]);
    expect((await tryAs(db, b.admin, removeObjects)).rows).toEqual([]);
  });

  test("is refused while it is paused", async () => {
    await pause(own.admin, a.id);
    await expect(remove(a.admin, `a${number}`)).rejects.toThrow(ONLY_ADMINS);
  });
});
