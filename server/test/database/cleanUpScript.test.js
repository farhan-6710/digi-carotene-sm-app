import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getTables } from "./catalog";
import { getTries, tryAll } from "./compareAccess";
import { describeDatabase } from "./describeDatabase";
import { makeOrganisation } from "./fillOrganisation";
import { FILES, getOne, insert, makeDatabase, runAs, runAsOwner, signUp, tryAs } from "./testDatabase";

const SLOW_MS = 60_000;

// The script that drops the columns nobody reads. It is never in Git. Where it is missing, there is nothing to test
const ROOT = new URL("../../../", import.meta.url);
const SCRIPT = new URL("live-clean-up.private.sql", ROOT);
// The files that the live database is like before it, and the files right after it are the ones of today
const BEFORE = "a8f3ed22";
const readOldFile = (name) =>
  execFileSync("git", ["show", `${BEFORE}:supabase/migrations/${name}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e7 });

const DROPPED = {
  dc_growth_benchmarks: ["locked_kpis", "edited_kpis"],
  dc_tasks: ["cancelled_at", "reopened_count"],
  dc_leads: ["converted_at", "deleted_by"],
};

// All rows as they are saved, without the columns that go
async function getAllRows(db, tables) {
  const all = {};
  for (const table of tables) {
    const { rows } = await db.query(`select (to_jsonb(r) - $1::text[])::text as row from public.${table} r order by 1`, [DROPPED[table] ?? []]);
    all[table] = rows.map(({ row }) => row);
  }
  return all;
}

// A new value for each kind of column, to try whether someone may change it
const NEW_VALUES = {
  text: (name) => `coalesce(${name}, '') || 'x'`,
  uuid: () => "null",
  boolean: (name) => `not ${name}`,
  integer: (name) => `${name} + 1`,
  "timestamp with time zone": () => "'2031-01-01'",
};

// Changes each column of the tasks and leads, one at a time
async function getColumnTries(db) {
  const { rows } = await db.query(
    "select table_name, column_name, data_type from information_schema.columns where table_schema = 'public' and table_name in ('dc_tasks', 'dc_leads')");
  return rows
    .filter((row) => !DROPPED[row.table_name].includes(row.column_name))
    .map(({ table_name, column_name, data_type }) =>
      `update public.${table_name} set ${column_name} = ${NEW_VALUES[data_type]?.(column_name) ?? "default"}`);
}

describe.skipIf(!existsSync(SCRIPT))("the script that drops the columns nobody reads", async () => {
  if (!existsSync(SCRIPT)) return;
  const script = readFileSync(SCRIPT, "utf8");
  const stepTwo = script.indexOf("-- ========== STEP 2");
  const ask = async (tx) => (await tx.query(script.slice(script.indexOf("with counted"), stepTwo))).rows;
  const check = script.slice(script.indexOf("-- The check."));

  const db = await makeDatabase(FILES.map(readOldFile));
  const a = await makeOrganisation(db, "one");
  await makeOrganisation(db, "two");
  const addLogin = async (name, permissions) => {
    const member = await runAs(db, a.admin, async (tx) => {
      const role = await insert(tx, "dc_roles", { name, permissions });
      return insert(tx, "dc_team_members", { member_name: name, email: `${name}@one.test`, role_id: role.id });
    });
    return { ...member, login: await signUp(db, `${name}@one.test`) };
  };
  const own = await addLogin("own", { tasks: { read: "own", update: "own" }, leads: { read: "own", update: "own" } });
  const deleter = await addLogin("deleter", { tasks: { read: "all" }, leads: { read: "all", delete: "all" } });
  // Values in every column that goes, made by the functions of today, and one without history
  const { deleted, loser, ready } = await runAs(db, a.admin, async (tx) => {
    const add = (name, values) => insert(tx, "dc_leads", { name, owner_id: own.id, ...values });
    const isWon = { stage: "won", expected_value_monthly: 5 };
    const leads = { deleted: await add("Deleted"), loser: await add("Other"), won: await add("Won", isWon), ready: await add("Ready", isWon) };
    await tx.query("select public.dc_crm_bulk_update_leads($1, 'delete')", [[leads.deleted.id]]);
    await tx.query("select public.dc_convert_lead_to_client($1, $2)", [leads.won.id, { client_name: "New" }]);
    await insert(tx, "dc_task_assignees", { task_id: a.devTask.id, team_member_id: own.id });
    for (const [action, note] of [["complete", null], ["reopen", "Again"], ["cancel", "No"]]) {
      await tx.query("select public.dc_task_transition($1, $2, $3)", [a.devTask.id, action, note]);
    }
    return leads;
  });
  await db.query("update public.dc_growth_benchmarks set locked_kpis = '{cpm}' where id = (select id from public.dc_growth_benchmarks limit 1)");
  await db.query("update public.dc_tasks set reopened_count = 3 where id = $1", [a.task.id]);

  // What each function does, as saved rows. Times and new ids differ on every run, so they count only as "a time" and "an id"
  const steps = [
    ["select public.dc_task_transition($1, 'cancel', 'No')", [a.task.id]],
    ["select public.dc_task_transition($1, 'complete', null, null, 'complete_anyway')", [a.task.id]],
    ["select public.dc_task_bulk($1, 'status', '{\"action\":\"block\",\"note\":\"Wait\"}')", [[a.task.id]]],
    ["select public.dc_crm_merge_leads($1, $2, '{\"city\":\"Pune\"}')", [a.lead.id, loser.id]],
    ["select public.dc_crm_bulk_update_leads($1, 'delete')", [[a.lead.id, loser.id]]],
    ["select public.dc_crm_bulk_update_leads($1, 'restore')", [[deleted.id]]],
    ["select public.dc_convert_lead_to_client($1, '{\"client_name\":\"Newer\"}')", [ready.id]],
  ];
  const known = new Set(Object.values(await getAllRows(db, await getTables(db))).join().match(/[0-9a-f-]{36}/g));
  const simplify = (rows) => JSON.stringify(rows)
    .replaceAll(/\d{4}-\d\d-\d\dT[\d:.]+\+00:00/g, "a time")
    .replaceAll(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, (id) => (known.has(id) ? id : "an id"));
  const getEffects = async () => {
    const effects = {};
    for (const [name, login] of Object.entries({ admin: a.admin, member: a.memberLogin, own: own.login, deleter: deleter.login })) {
      for (const [sql, values] of steps) {
        const { error, checked } = await tryAs(db, login, sql, values, { check: async (tx) => {
          const rows = await getAllRows(tx, ["dc_tasks", "dc_leads", "dc_clients", "dc_task_activity", "dc_audit_log", "dc_notifications", "dc_lead_stage_history"]);
          return Object.values(rows).map((some) => some.map((row) => simplify(row)).sort());
        } });
        effects[`${name}: ${sql}`] = { error: error?.message, checked };
      }
    }
    return effects;
  };
  const tables = await getTables(db);
  const keys = { dc_tasks: ["id"], dc_leads: ["id"] };
  // Taken before the change. A row that holds a dropped column can't be added again, so only the changes and deletes
  const rowTries = (await getTries(db, ["dc_tasks", "dc_leads"], keys, 6)).filter((sql) => !sql.startsWith("insert"));
  const tries = [...rowTries, ...(await getColumnTries(db))];
  const getAnswers = async () => {
    const answers = {};
    for (const [name, login] of Object.entries({ admin: a.admin, member: a.memberLogin, own: own.login, deleter: deleter.login, client: a.clientLogin, guest: null })) {
      Object.assign(answers, await tryAll(db, name, login, tries));
    }
    return answers;
  };

  const lost = await ask(db);
  const rows = await getAllRows(db, tables);
  const effects = await getEffects();
  const answers = await getAnswers();
  await runAsOwner(db, script);
  const parts = await describeDatabase(db);

  test("makes the same database as the four files", async () => {
    const expected = await describeDatabase(await makeDatabase());
    for (const name of Object.keys(expected)) expect(parts[name], name).toEqual(expected[name]);
  }, SLOW_MS);

  test("changes no other value, and a second run changes nothing at all", async () => {
    expect(Object.values(rows).every((some) => some.length > 0)).toBe(true);
    expect(await getAllRows(db, tables)).toEqual(rows);
    await runAsOwner(db, script);
    expect(await getAllRows(db, tables)).toEqual(rows);
    expect(await describeDatabase(db)).toEqual(parts);
  });

  test("every function still does the same", async () => {
    expect(await getEffects()).toEqual(effects);
    const errors = Object.values(effects).map(({ error }) => error);
    expect(errors.filter((error) => error === undefined).length).toBeGreaterThan(10);
    expect(errors.filter(Boolean).length).toBeGreaterThan(5);
  });

  test("everybody may still change the same tasks and leads", async () => {
    const after = await getAnswers();
    expect(Object.keys(answers).filter((key) => answers[key] !== after[key])).toEqual([]);
    const all = Object.values(answers);
    for (const text of ["Use the task action buttons to change this.", "Your role cannot change this lead.", "Your role cannot delete or restore this lead."]) {
      expect(all.some((answer) => answer.endsWith(text)), text).toBe(true);
    }
  });

  test("the question before it counts what is lost, and still works afterwards", async () => {
    const find = (list, what) => list.find((row) => row.what === what);
    expect(find(lost, "dc_growth_benchmarks.locked_kpis")).toMatchObject({ rows_with_a_value: 1, only_here: 1 });
    expect(find(lost, "dc_growth_benchmarks.edited_kpis")).toMatchObject({ rows_with_a_value: 0, only_here: 0 });
    expect(find(lost, "dc_tasks.cancelled_at")).toMatchObject({ rows_with_a_value: 1, only_here: 0 });
    // One was reopened with the button, and one has a number without history
    expect(find(lost, "dc_tasks.reopened_count")).toMatchObject({ rows_with_a_value: 2, only_here: 1 });
    expect(find(lost, "dc_leads.converted_at")).toMatchObject({ rows_with_a_value: 1, only_here: 0 });
    expect(find(lost, "dc_leads.deleted_by")).toMatchObject({ rows_with_a_value: 1, only_here: 0 });
    expect(lost.filter((row) => row.what.startsWith("index"))).toHaveLength(2);
    const later = await ask(db);
    expect(later.filter((row) => row.rows_with_a_value > 0)).toEqual([]);
    expect(later.filter((row) => row.what.startsWith("index"))).toHaveLength(1);
  });

  test("the check says YES, and NO when something is wrong", async () => {
    expect(await getOne(db, check)).toEqual({ "Is everything right?": "YES", problem: "" });
    const old = await makeDatabase(FILES.map(readOldFile));
    const answer = await getOne(old, check);
    expect(answer["Is everything right?"]).toBe("NO");
    for (const text of ["dc_leads.deleted_by is still there", "dc_task_transition still names cancelled_at", "follow_up_date is still there", "check_same_organisation"]) {
      expect(answer.problem).toContain(text);
    }
  }, SLOW_MS);
});
