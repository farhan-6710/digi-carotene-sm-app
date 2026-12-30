import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getTables } from "./catalog";
import { fillOrganisation, makeOrganisation } from "./fillOrganisation";
import { FILES, getOne, insert, makeDatabase, runAs, runAsOwner, signUp } from "./testDatabase";

// The live database gets the organisations from a script that is never in Git. Where it is missing, there is nothing to test
const ROOT = new URL("../../../", import.meta.url);
const SCRIPT = new URL("organisations-live.private.sql", ROOT);
const CHECK = new URL("organisations-check.private.sql", ROOT);
// Run after it: faster access rules for clients
const SPEED_SCRIPT = new URL("client-portal-speed.private.sql", ROOT);

// The files that made the live database
const BEFORE = "5806da2b";
const readOldFile = (name) =>
  execFileSync("git", ["show", `${BEFORE}:supabase/migrations/${name}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e7 });

// Everything a database consists of, as sorted lines of text
const PARTS = {
  columns: `select c.relname || '.' || row_number() over (partition by c.oid order by a.attnum) || ' ' || a.attname || ' ' || format_type(a.atttypid, a.atttypmod)
      || ' ' || a.attnotnull || ' ' || a.attidentity::text || ' ' || coalesce(pg_get_expr(d.adbin, d.adrelid), '') || ' ' || coalesce(a.attacl::text, '') as line
    from pg_attribute a join pg_class c on c.oid = a.attrelid and c.relkind = 'r'
    left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where c.relnamespace = 'public'::regnamespace and a.attnum > 0 and not a.attisdropped`,
  tables: `select relname || ' ' || relkind::text || ' ' || relrowsecurity || ' ' || relforcerowsecurity || ' ' || coalesce(relacl::text, '') as line
    from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'S', 'v')`,
  constraints: `select conrelid::regclass || ' ' || conname || ' ' || pg_get_constraintdef(oid) || ' ' || convalidated as line
    from pg_constraint where connamespace = 'public'::regnamespace`,
  indexes: "select indexdef as line from pg_indexes where schemaname = 'public'",
  policies: `select tablename || ' ' || policyname || ' ' || permissive || ' ' || roles::text || ' ' || cmd || ' ' || coalesce(qual, '') || ' ' || coalesce(with_check, '') as line
    from pg_policies where schemaname = 'public'`,
  triggers: `select pg_get_triggerdef(oid) || ' ' || tgenabled::text as line from pg_trigger where not tgisinternal`,
  functions: `select pg_get_functiondef(oid) || ' ' || (select string_agg(allowed, ' ' order by allowed) from unnest(proacl::text[]) allowed) as line
    from pg_proc where pronamespace = 'public'::regnamespace`,
  extensions: "select extname || ' ' || extnamespace::regnamespace as line from pg_extension",
};
async function describeDatabase(db) {
  const parts = {};
  for (const [name, sql] of Object.entries(PARTS)) {
    parts[name] = (await db.query(sql)).rows.map(({ line }) => line).sort();
  }
  return parts;
}

// All rows without what the script adds or takes away
async function getAllRows(db, tables) {
  const all = {};
  for (const table of tables) {
    const without = table === "dc_crm_settings" ? "'{organisation_id,id}'" : "'{organisation_id}'";
    const { rows } = await db.query(`select (to_jsonb(r) - ${without}::text[])::text as row from public.${table} r order by 1`);
    all[table] = rows.map(({ row }) => row);
  }
  return all;
}

describe.skipIf(!existsSync(SCRIPT))("the script for the live database", async () => {
  if (!existsSync(SCRIPT)) return;
  const script = readFileSync(SCRIPT, "utf8");

  // The database as it is today, with data and the first admin as in docs/DEPLOY.md
  const db = await makeDatabase(FILES.map(readOldFile));
  await db.query("insert into public.dc_team_members (member_name, email, role_id) select 'Admin of live', 'admin@live.test', id from public.dc_roles where is_admin");
  const live = await fillOrganisation(db, "live", await signUp(db, "admin@live.test"));
  // The newest task is gone, but its key was given
  await db.query("delete from public.dc_tasks where key = 'DC-4'");
  const tables = await getTables(db);
  const before = await getAllRows(db, tables);
  await runAsOwner(db, script);
  await runAsOwner(db, readFileSync(SPEED_SCRIPT, "utf8"));
  const after = await getAllRows(db, tables);

  test("makes the same database as the four files", async () => {
    const parts = await describeDatabase(db);
    const expected = await describeDatabase(await makeDatabase());
    for (const name of Object.keys(PARTS)) expect(parts[name], name).toEqual(expected[name]);
    expect(expected.policies.length).toBeGreaterThan(141);
  });

  test("loses and changes no row", () => {
    expect(Object.values(before).every((rows) => rows.length > 0)).toBe(true);
    expect(after).toEqual(before);
  });

  test("the check says YES", async () => {
    const { rows } = await db.query(readFileSync(CHECK, "utf8"));
    expect(rows).toEqual([{ question: "Is everything right?", answer: "YES", problem: "" }]);
  });

  // One thing that is wrong, and what the check says about it
  test.each([
    ['drop policy "Team read leads" on public.dc_leads', "found: "],
    ['create policy "Extra" on public.dc_leads for select to authenticated using (true)', "found: "],
    ['drop policy "Only own organisation" on public.dc_leads', "dc_leads: Only own organisation"],
    ['alter policy "Only own organisation" on public.dc_leads using (true)', "dc_leads: Only own organisation"],
    ['alter policy "Only own organisation" on public.dc_leads with check (true)', "dc_leads: Only own organisation"],
    ['alter policy "Only own organisation" on public.dc_leads to anon', "dc_leads: Only own organisation"],
    ['alter policy "Only own organisation" on public.dc_leads using (organisation_id = public.dc_current_organisation_id() or true)',
      'dc_leads: its condition has an "or"'],
    ['alter policy "Team update task comments" on public.dc_task_comments with check (true)', "dc_task_comments: Team update task comments"],
    ["alter table public.dc_leads disable row level security", "dc_leads"],
    ["grant insert on public.dc_organisations to authenticated", "dc_organisations: authenticated insert"],
    ["grant select on public.dc_organisation_keys to anon", "dc_organisation_keys: anon select"],
    ["grant update (is_active) on public.dc_organisations to authenticated", "authenticated is_active"],
    ["revoke select on public.dc_organisations from authenticated", "dc_organisations: authenticated select"],
    ["grant execute on function public.dc_add_starting_data to authenticated", "dc_add_starting_data"],
    ["grant execute on function public.dc_member_permission to authenticated", "dc_member_permission"],
    ["alter function public.dc_can_see_task security invoker", "dc_can_see_task"],
    ["alter function public.dc_leads_before_write security definer", "dc_leads_before_write"],
    ["create or replace function public.dc_is_team_profile() returns boolean language sql security definer as 'select true'", "dc_is_team_profile"],
    ["drop trigger check_same_organisation on public.dc_tasks", "dc_tasks: check_same_organisation"],
    ["alter table public.dc_posts alter column organisation_id drop default", "dc_posts"],
    ["alter table public.dc_posts drop constraint dc_posts_organisation_id_fkey", "dc_posts"],
    ["alter table public.dc_tasks drop constraint dc_tasks_organisation_id_key_key", "dc_tasks: organisation_id, key"],
    ["drop index public.dc_roles_organisation_id_idx", "dc_roles: organisation_id"],
    ["alter table public.dc_crm_settings drop constraint dc_crm_settings_pkey", "dc_crm_settings: organisation_id"],
    ["create unique index on public.dc_tasks (key)", "dc_tasks: key"],
    ["alter table public.dc_shoot_bookings drop constraint dc_shoot_bookings_organisation_id_tsrange_excl", "the rule of dc_shoot_bookings"],
    ["alter table public.dc_organisations drop constraint dc_organisations_organisation_name_check", "the check on dc_organisations"],
  ])("the check says NO after: %s", async (sql, problem) => {
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      const { rows } = await tx.query(readFileSync(CHECK, "utf8"));
      expect(rows[0].answer).toBe("NO");
      expect(rows.slice(1).some((row) => row.problem.startsWith(problem)), JSON.stringify(rows)).toBe(true);
      await tx.rollback();
    });
  });

  test("the script for the test project changes nothing in a database that is new already, also twice", async () => {
    const updated = await makeDatabase();
    const expected = await describeDatabase(updated);
    const update = readFileSync(new URL("organisations-testproject.private.sql", ROOT), "utf8");
    await runAsOwner(updated, update);
    await runAsOwner(updated, update);
    expect(await describeDatabase(updated)).toEqual(expected);
  });

  test("a second run stops and changes nothing", async () => {
    await expect(runAsOwner(db, script)).rejects.toThrow("This script has run before. Nothing was changed.");
    expect(await getAllRows(db, tables)).toEqual(before);
  });

  test("stops before it changes anything when the database is not as expected", async () => {
    const other = await makeDatabase(FILES.map(readOldFile));
    await other.exec("drop index public.dc_roles_lower_idx");
    await expect(runAsOwner(other, script)).rejects.toThrow("Expected 8 unique rules to replace, but found 7.");
    expect(await getTables(other)).toEqual(tables);
  });

  test("the people of Digi Carotene go on, and the next task has a key that was never used", async () => {
    expect(live.task.key).toBe("DC-1");
    const task = await runAs(db, live.admin, (tx) =>
      insert(tx, "dc_tasks", { title: "T", due_at: "2030-01-01", sm_project_id: live.smProject.id, created_by_team_member_id: live.adminMember.id }));
    expect(task.key).toBe("DC-5");
    const counts = await runAs(db, live.memberLogin, (tx) =>
      getOne(tx, "select (select count(*)::int from public.dc_clients) as clients, (select count(*)::int from public.dc_leads) as leads"));
    expect(counts).toEqual({ clients: 1, leads: 2 });
  });

  test("a second organisation starts beside it", async () => {
    const other = await makeOrganisation(db, "second");
    expect(other.task.key).toBe("TASK-1");
    expect(await runAs(db, other.admin, (tx) => getOne(tx, "select count(*)::int as n from public.dc_clients"))).toEqual({ n: 1 });
  });
});
