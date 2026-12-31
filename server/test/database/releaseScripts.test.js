import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getTables } from "./catalog";
import { describeDatabase } from "./describeDatabase";
import { makeOrganisation } from "./fillOrganisation";
import { FILES, getOne, makeDatabase, runAsOwner } from "./testDatabase";

// Each of these tests makes a database of its own
const SLOW_MS = 30_000;

// The scripts of this release, in this order: three before the new server is live, and the clean-up after it. They are never in Git, and
// neither is the check that compares the live database with the files. Where one is missing, there is nothing to test
const ROOT = new URL("../../../", import.meta.url);
const [FEATURES, TASKS, SETTING, CLEAN_UP] = ["build-features", "simplify-tasks", "unused-setting", "clean-up"].map((name) => new URL(`live-${name}.private.sql`, ROOT));
const SCRIPTS = [FEATURES, TASKS, SETTING, CLEAN_UP];
const LIVE_CHECK = new URL("check-live-database.private.sql", ROOT);
const isReady = [...SCRIPTS, LIVE_CHECK].every((url) => existsSync(url));
const read = (url) => readFileSync(url, "utf8");
// The files that the live database is like before them
const BEFORE = "7051f4d9";
const readOldFile = (name) =>
  execFileSync("git", ["show", `${BEFORE}:supabase/migrations/${name}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e7 });

// The new columns, with their value in the rows of today. Each organisation gets a form_token of its own
const NEW_COLUMNS = {
  dc_crm_settings: { is_form_on: false, form_token: expect.any(String) },
  dc_notifications: { recipient_client_id: null },
  dc_profiles: { is_app_owner: false },
};

// The columns that are dropped, with their values
const DROPPED_SETTING = "no_answer_nudge_attempts";
const DROPPED_COLUMNS = {
  dc_crm_settings: [DROPPED_SETTING],
  dc_growth_benchmarks: ["locked_kpis", "edited_kpis"],
  dc_tasks: ["cancelled_at", "reopened_count"],
  dc_leads: ["converted_at", "deleted_by"],
};

async function getAllRows(db, tables) {
  const all = {};
  for (const table of tables) {
    all[table] = (await db.query(`select to_jsonb(r) as row from public.${table} r order by r::text`)).rows.map(({ row }) => row);
  }
  return all;
}
const sortRows = (rows) => rows.toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

const runAll = async (db, scripts) => {
  for (const script of scripts) await runAsOwner(db, read(script));
};
const query = async (db, sql) => (await db.query(sql)).rows;

describe.skipIf(!isReady)("the scripts for the next release", async () => {
  if (!isReady) return;
  // The last question of each script, and the first of the one that drops a setting, which is run alone
  const check = read(FEATURES).slice(read(FEATURES).indexOf("-- THE CHECK."));
  const tasksCheck = read(TASKS).slice(read(TASKS).indexOf("-- The check."));
  const settingCheck = read(SETTING).slice(read(SETTING).indexOf("-- Check:"));
  const askForSetting = read(SETTING).slice(0, read(SETTING).indexOf("-- ========== STEP 2"));
  const liveCheck = read(LIVE_CHECK);
  const secondQuestion = liveCheck.indexOf("-- ========== QUESTION 2");
  const getDifferences = async (db) => (await query(db, liveCheck.slice(secondQuestion))).filter(({ answer }) => answer !== "same");

  const oldFiles = FILES.map(readOldFile);
  const db = await makeDatabase(oldFiles);
  await makeOrganisation(db, "one");
  await makeOrganisation(db, "two");
  const tables = await getTables(db);
  const before = await getAllRows(db, tables);
  const partsBefore = await describeDatabase(db);
  await runAll(db, SCRIPTS);
  const after = await getAllRows(db, tables);
  const parts = await describeDatabase(db);
  const expected = await describeDatabase(await makeDatabase());
  const checked = await query(db, check);

  test("makes the same database as the four files", () => {
    for (const name of Object.keys(expected)) expect(parts[name], name).toEqual(expected[name]);
    expect(parts).not.toEqual(partsBefore);
  });

  test("changes and loses no row, and marks no owner of the app", () => {
    for (const table of tables) {
      expect(before[table].length, table).toBeGreaterThan(0);
      const added = NEW_COLUMNS[table] ?? {};
      const withoutNew = after[table].map((row) => Object.fromEntries(Object.entries(row).filter(([name]) => !(name in added))));
      const withoutDropped = before[table].map((row) =>
        Object.fromEntries(Object.entries(row).filter(([name]) => !DROPPED_COLUMNS[table]?.includes(name))));
      expect(sortRows(withoutNew), table).toEqual(sortRows(withoutDropped));
      for (const row of after[table]) expect(row, table).toMatchObject(added);
    }
  });

  test("each check says that all is right", async () => {
    expect(checked).toEqual([{ question: "Is everything right?", answer: "YES", problem: "" }]);
    expect(await query(db, tasksCheck)).toEqual([{ "Is everything right?": "YES" }]);
    expect(await query(db, settingCheck)).toEqual([{ columns_left: 0 }]);
  });

  test("the question before the setting goes names who changed it, and does not fail afterwards", async () => {
    const old = await makeDatabase(oldFiles);
    await makeOrganisation(old, "same");
    expect(await query(old, askForSetting)).toEqual([]);
    const { id } = await makeOrganisation(old, "changed");
    await old.query(`update public.dc_crm_settings set ${DROPPED_SETTING} = 5 where organisation_id = $1`, [id]);
    expect(await query(old, askForSetting)).toEqual([{ organisation_name: "changed", [DROPPED_SETTING]: "5" }]);
    await runAll(old, [SETTING, SETTING]);
    expect(await query(old, askForSetting)).toEqual([]);
  }, SLOW_MS);

  test("the check of the live database finds no difference, and its first answer is the one it expects", async () => {
    expect(await getDifferences(db)).toEqual([]);
    const kinds = await query(db, liveCheck.slice(liveCheck.indexOf("-- ========== QUESTION 1"), secondQuestion));
    expect(kinds.length).toBe(9);
    for (const { kind, count, md5 } of kinds) {
      expect(liveCheck).toMatch(new RegExp(`^--   ${kind} +${count}   ${md5}$`, "m"));
    }
  });

  test.each([
    [FEATURES, "storage", "bucket task-files", "missing live"],
    [TASKS, "functions", "dc_check_open_items(p_task_id uuid, p_task_key text, p_override text)", "missing live"],
    [SETTING, "columns", `dc_crm_settings.${DROPPED_SETTING}`, "only live"],
    [CLEAN_UP, "columns", "dc_leads.deleted_by", "only live"],
  ])("the check of the live database names what is wrong without %s", async (missing, kind, name, answer) => {
    const other = await makeDatabase(oldFiles);
    await runAll(other, SCRIPTS.filter((script) => script !== missing));
    expect(await getDifferences(other)).toContainEqual(expect.objectContaining({ kind, name, answer }));
  }, SLOW_MS);

  test("the check of the live database sees a changed rule of the storage, and only reads", async () => {
    const write = /^\s*(insert|update|delete|alter|create|drop|grant|revoke|truncate|do|call|set|begin|commit)\b/im;
    expect(liveCheck.replaceAll(/--.*$/gm, "")).not.toMatch(write);
    await db.transaction(async (tx) => {
      await tx.exec("alter policy \"Read task files\" on storage.objects using (true)");
      expect(await getDifferences(tx)).toEqual([expect.objectContaining({ kind: "storage", name: "objects.Read task files", answer: "different" })]);
      await tx.rollback();
    });
  });

  test("a second run changes nothing", async () => {
    await runAll(db, SCRIPTS);
    expect(await getAllRows(db, tables)).toEqual(after);
    expect(await describeDatabase(db)).toEqual(parts);
    expect((await db.query("select id from storage.buckets")).rows).toHaveLength(2);
  });

  // One thing that is wrong, and what the check says about it
  test.each([
    ["alter table public.dc_profiles drop column is_app_owner", "dc_profiles.is_app_owner is missing"],
    ["alter table public.dc_notifications drop constraint dc_notifications_check1", "dc_notifications: the check on num_nonnulls"],
    ["alter table public.dc_task_files disable row level security", "public.dc_task_files: its access rules are off"],
    ['drop policy "Upload own task files" on storage.objects', "storage.objects: found 3 access rules, expected 4"],
    ['alter policy "Team manage own lead stars" on public.dc_lead_stars to public', "public.dc_lead_stars: found 0 access rules, expected 1"],
    ["update storage.buckets set public = true", "the storage bucket task-files"],
    ["drop trigger notify_client_approval on public.dc_production_plan_items", "the trigger notify_client_approval"],
    ["grant update on public.dc_profiles to authenticated", "authenticated may update dc_profiles"],
    ["grant execute on function public.dc_organisation_to_delete to authenticated", "dc_organisation_to_delete: "],
    ["revoke execute on function public.dc_intake_form from anon", "dc_intake_form: "],
  ])("the check says NO after: %s", async (sql, problem) => {
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      const row = await getOne(tx, check);
      expect([row.answer, row.problem]).toEqual(["NO", expect.stringContaining(problem)]);
      await tx.rollback();
    });
  });

  test("the app of today can still fill an organisation", async () => {
    expect((await makeOrganisation(db, "three")).task.key).toBe("TASK-1");
  });
});
