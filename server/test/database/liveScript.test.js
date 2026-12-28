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

  test("the check says YES, and names what is wrong when something is", async () => {
    const check = readFileSync(CHECK, "utf8");
    expect((await db.query(check)).rows).toEqual([{ question: "Is everything right?", answer: "YES", problem: "" }]);

    await db.transaction(async (tx) => {
      await tx.exec(`drop policy "Only own organisation" on public.dc_leads;
        drop trigger check_same_organisation on public.dc_tasks;
        grant execute on function public.dc_add_starting_data to authenticated;
        create or replace function public.dc_is_team_profile() returns boolean language sql as 'select true';
        alter table public.dc_posts alter column organisation_id drop default;
        create unique index on public.dc_tasks (key);`);
      const { rows } = await tx.query(check);
      expect(rows[0].answer).toBe("NO");
      expect(rows.slice(1).map(({ problem }) => problem)).toEqual([
        "dc_posts", "dc_leads: Only own organisation", "dc_is_team_profile", "dc_add_starting_data",
        "dc_tasks: check_same_organisation", "dc_tasks: dc_tasks_key_idx",
      ]);
      await tx.rollback();
    });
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
