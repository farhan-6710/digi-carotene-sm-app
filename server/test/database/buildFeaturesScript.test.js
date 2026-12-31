import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getTables } from "./catalog";
import { describeDatabase } from "./describeDatabase";
import { makeOrganisation } from "./fillOrganisation";
import { FILES, getOne, makeDatabase, runAsOwner } from "./testDatabase";

// The script that brings the features of the new version to the live database. It is never in Git. Where it is missing,
// there is nothing to test
const ROOT = new URL("../../../", import.meta.url);
const SCRIPT = new URL("live-build-features.private.sql", ROOT);
// The files that the live database is like before it
const BEFORE = "7051f4d9";
const readOldFile = (name) =>
  execFileSync("git", ["show", `${BEFORE}:supabase/migrations/${name}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e7 });

// The new columns, with their value in the rows of today. Each organisation gets a form_token of its own
const NEW_COLUMNS = {
  dc_crm_settings: { is_form_on: false, form_token: expect.any(String) },
  dc_notifications: { recipient_client_id: null },
  dc_profiles: { is_app_owner: false },
};

async function getAllRows(db, tables) {
  const all = {};
  for (const table of tables) {
    all[table] = (await db.query(`select to_jsonb(r) as row from public.${table} r order by r::text`)).rows.map(({ row }) => row);
  }
  return all;
}
const sortRows = (rows) => rows.toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

describe.skipIf(!existsSync(SCRIPT))("the script for the new features", async () => {
  if (!existsSync(SCRIPT)) return;
  const script = readFileSync(SCRIPT, "utf8");
  const check = script.slice(script.indexOf("-- THE CHECK."));

  const db = await makeDatabase(FILES.map(readOldFile));
  await makeOrganisation(db, "one");
  await makeOrganisation(db, "two");
  const tables = await getTables(db);
  const before = await getAllRows(db, tables);
  const partsBefore = await describeDatabase(db);
  await runAsOwner(db, script);
  const after = await getAllRows(db, tables);
  const parts = await describeDatabase(db);
  const expected = await describeDatabase(await makeDatabase());
  const { rows: checked } = await db.query(check);

  test("makes the same database as the four files", () => {
    for (const name of Object.keys(expected)) expect(parts[name], name).toEqual(expected[name]);
    expect(parts).not.toEqual(partsBefore);
  });

  test("changes and loses no row, and marks no owner of the app", () => {
    for (const table of tables) {
      expect(before[table].length, table).toBeGreaterThan(0);
      const added = NEW_COLUMNS[table] ?? {};
      const withoutNew = after[table].map((row) => Object.fromEntries(Object.entries(row).filter(([name]) => !(name in added))));
      expect(sortRows(withoutNew), table).toEqual(sortRows(before[table]));
      for (const row of after[table]) expect(row, table).toMatchObject(added);
    }
  });

  test("the check says YES", () => {
    expect(checked).toEqual([{ question: "Is everything right?", answer: "YES", problem: "" }]);
  });

  test("a second run changes nothing", async () => {
    await runAsOwner(db, script);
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
