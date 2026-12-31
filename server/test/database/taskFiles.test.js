import { beforeAll, describe, expect, test } from "vitest";
import { makeOrganisation } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, tryAs } from "./testDatabase";

// Who may read, add and delete the files on tasks and the logos, in the tables and in storage
const db = await makeDatabase();
const NOT_ALLOWED = "42501";
const TASK_FILES = "task-files";
const LOGOS = "organisation-logos";
const ADD_ROW = "insert into public.dc_task_files (task_id, author_team_member_id, author_client_id, file_name, size_bytes) values ($1, $2, $3, 'x.png', 1)";
const ADD_OBJECT = "insert into storage.objects (bucket_id, name, owner_id) values ($1, $2, auth.uid()::text)";
const DELETE_ROW = "delete from public.dc_task_files where id = $1";
const DELETE_OBJECT = "delete from storage.objects where name = $1";

let a;
let b;
let hiddenFile;
const pathOf = (organisation, file) => `${organisation.id}/${file.id}`;
const readNames = async (login) => (await tryAs(db, login, "select name from storage.objects order by name")).rows.map(({ name }) => name);

// Change what the member of A may do with tasks, for one try
const mayDo = (tasks) => ({ before: `update public.dc_roles set permissions = '${JSON.stringify({ tasks })}' where id = '${a.role.id}'` });

beforeAll(async () => {
  a = await makeOrganisation(db, "a");
  b = await makeOrganisation(db, "b");
  // The website task is not visible to the client
  hiddenFile = await runAs(db, a.admin, (tx) =>
    insert(tx, "dc_task_files", { task_id: a.devTask.id, author_team_member_id: a.adminMember.id, file_name: "secret.pdf", size_bytes: 1 }));
  for (const [organisation, file, login] of [[a, a.file, a.admin], [a, a.clientFile, a.clientLogin], [a, hiddenFile, a.admin], [b, b.file, b.admin]]) {
    await runAs(db, login, (tx) => tx.query(ADD_OBJECT, [TASK_FILES, pathOf(organisation, file)]));
  }
});

describe("reading", () => {
  test("the team reads the files of its tasks, a client only those of tasks that are visible to them", async () => {
    const visible = [pathOf(a, a.file), pathOf(a, a.clientFile)];
    expect(await readNames(a.admin)).toEqual([...visible, pathOf(a, hiddenFile)].sort());
    expect(await readNames(a.clientLogin)).toEqual(visible.sort());
    expect((await tryAs(db, a.clientLogin, "select id from public.dc_task_files where task_id = $1", [a.devTask.id])).rows).toEqual([]);
  });

  test("another organisation reads only its own, a guest nothing", async () => {
    for (const login of [b.admin, b.memberLogin, b.clientLogin]) expect(await readNames(login)).toEqual([pathOf(b, b.file)]);
    expect(await readNames(null)).toEqual([]);
  });

  test("a member whose role may read no tasks reads no files", async () => {
    const { rows } = await tryAs(db, a.memberLogin, "select name from storage.objects", [], mayDo({}));
    expect(rows).toEqual([]);
  });
});

describe("adding", () => {
  const add = (login, task, { member = null, client = null }) => tryAs(db, login, ADD_ROW, [task.id, member?.id, client?.id]);

  test("is for who may comment: the team on tasks they see, a client on visible ones", async () => {
    expect((await add(a.memberLogin, a.task, { member: a.member })).affectedRows).toBe(1);
    expect((await add(a.clientLogin, a.task, { client: a.client })).affectedRows).toBe(1);
    expect((await add(a.clientLogin, a.devTask, { client: a.client })).error.code).toBe(NOT_ALLOWED);
    expect((await add(b.admin, a.task, { member: b.adminMember })).error.code).toBe(NOT_ALLOWED);
    expect((await add(b.clientLogin, a.task, { client: b.client })).error.code).toBe(NOT_ALLOWED);
  });

  test("is never done in the name of someone else", async () => {
    expect((await add(a.memberLogin, a.task, { member: a.adminMember })).error.code).toBe(NOT_ALLOWED);
    expect((await add(a.clientLogin, a.task, { member: a.member })).error.code).toBe(NOT_ALLOWED);
    expect((await add(a.memberLogin, a.task, {})).error.code).toBe(NOT_ALLOWED);
  });

  test("in storage needs the row of the same person first", async () => {
    const upload = async (login, name) => (await tryAs(db, login, ADD_OBJECT, [TASK_FILES, name])).error?.code;
    expect(await upload(a.admin, `${a.id}/${crypto.randomUUID()}`)).toBe(NOT_ALLOWED);
    expect(await upload(a.memberLogin, pathOf(a, a.file))).toBe(NOT_ALLOWED);
    expect(await upload(a.clientLogin, pathOf(a, a.file))).toBe(NOT_ALLOWED);
    expect(await upload(b.admin, pathOf(a, a.file))).toBe(NOT_ALLOWED);
    expect(await upload(a.admin, pathOf(a, a.file))).toBeUndefined();
  });

  test("nobody replaces a file or the row of one", async () => {
    for (const sql of ["update storage.objects set name = 'x'", "update public.dc_task_files set file_name = 'x'"]) {
      for (const login of [a.admin, a.clientLogin, b.admin]) expect((await tryAs(db, login, sql)).affectedRows).toBe(0);
    }
  });
});

describe("deleting", () => {
  const remove = async (login, file, options) => (await tryAs(db, login, DELETE_ROW, [file.id], options)).affectedRows;
  const OWN = { read: "all", update: "own" };

  test("is for who added the file", async () => {
    expect(await remove(a.clientLogin, a.clientFile)).toBe(1);
    expect(await remove(a.clientLogin, a.file)).toBe(0);
    expect(await remove(a.memberLogin, a.file, mayDo({ read: "all" }))).toBe(0);
  });

  test("is for who manages the task: may update all of them, or manages its project", async () => {
    expect(await remove(a.memberLogin, a.clientFile)).toBe(1);
    expect(await remove(a.memberLogin, a.clientFile, mayDo(OWN))).toBe(0);
    const manages = `${mayDo(OWN).before}; update public.dc_sm_projects set manager_id = '${a.member.id}' where id = '${a.smProject.id}'`;
    expect(await remove(a.memberLogin, a.clientFile, { before: manages })).toBe(1);
  });

  test("is not for another organisation, nor for a client after the task was hidden", async () => {
    for (const login of [b.admin, b.memberLogin, b.clientLogin]) expect(await remove(login, a.clientFile)).toBe(0);
    const before = `update public.dc_tasks set client_visible = false where id = '${a.task.id}'`;
    expect(await remove(a.clientLogin, a.clientFile, { before })).toBe(0);
  });

  test("the files stay when the person who added them is deleted", async () => {
    const { checked } = await tryAs(db, a.admin, "delete from public.dc_team_members where member_name = 'Leaver'", [], {
      before: `insert into public.dc_team_members (organisation_id, member_name, email) values ('${a.id}', 'Leaver', 'leaver@a.test');
        update public.dc_task_files set author_team_member_id = (select id from public.dc_team_members where member_name = 'Leaver') where id = '${a.file.id}'`,
      check: (tx) => getOne(tx, "select file_name, author_team_member_id from public.dc_task_files where id = $1", [a.file.id]),
    });
    expect(checked).toEqual({ file_name: "a.png", author_team_member_id: null });
  });
});

describe("a file without its row", () => {
  const leftovers = async (login, before) => (await tryAs(db, login, "select * from public.dc_leftover_task_files() as name", [], { before })).rows.map(({ name }) => name);
  const taskIsGone = () => `set local session_replication_role = origin; delete from public.dc_tasks where id = '${a.task.id}'`;

  test("is found after its task was deleted, by the team of the same organisation", async () => {
    expect(await leftovers(a.admin)).toEqual([]);
    expect((await leftovers(a.memberLogin, taskIsGone())).sort()).toEqual([pathOf(a, a.file), pathOf(a, a.clientFile)].sort());
    expect(await leftovers(a.clientLogin, taskIsGone())).toEqual([pathOf(a, a.clientFile)]);
    expect(await leftovers(b.admin, taskIsGone())).toEqual([]);
  });

  test("can be removed. One that still has its row can't", async () => {
    const remove = async (login, before) => (await tryAs(db, login, DELETE_OBJECT, [pathOf(a, a.file)], { before })).affectedRows;
    expect(await remove(a.admin)).toBe(0);
    expect(await remove(a.memberLogin, taskIsGone())).toBe(1);
    expect(await remove(a.clientLogin, taskIsGone())).toBe(0);
    expect(await remove(b.admin, taskIsGone())).toBe(0);
  });
});

describe("the logo", () => {
  const upload = async (login, name) => (await tryAs(db, login, ADD_OBJECT, [LOGOS, name])).error?.code;

  test("is saved only by an admin, only for their own organisation", async () => {
    expect(await upload(a.admin, a.id)).toBeUndefined();
    for (const login of [a.memberLogin, a.clientLogin, b.admin, null]) expect(await upload(login, a.id)).toBe(NOT_ALLOWED);
    expect(await upload(a.admin, `${a.id}/other.png`)).toBe(NOT_ALLOWED);
  });

  test("is replaced and removed only by an admin of the same organisation", async () => {
    const before = `insert into storage.objects (bucket_id, name) values ('${LOGOS}', '${a.id}')`;
    for (const sql of ["update storage.objects set owner_id = 'x' where bucket_id = $1", "delete from storage.objects where bucket_id = $1"]) {
      expect((await tryAs(db, a.admin, sql, [LOGOS], { before })).affectedRows).toBe(1);
      for (const login of [a.memberLogin, a.clientLogin, b.admin]) expect((await tryAs(db, login, sql, [LOGOS], { before })).affectedRows).toBe(0);
    }
  });

  test("its bucket is public, the one of the files is not", async () => {
    const { rows } = await db.query("select id, public from storage.buckets order by id");
    expect(rows).toEqual([{ id: LOGOS, public: true }, { id: TASK_FILES, public: false }]);
  });
});
