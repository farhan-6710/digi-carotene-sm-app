// A real Postgres in memory (PGlite) with our own SQL files, for the tests in this folder. No live data
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";

export const FILES = ["001_tables.sql", "002_functions.sql", "003_access.sql", "004_starting_data.sql"];
const readFile = (name) => readFileSync(new URL(`../../../supabase/migrations/${name}`, import.meta.url), "utf8");

// What Supabase brings along: the roles, the logins, the storage, the timed jobs, and full rights on everything that is new.
// Those rights matter: a forgotten "revoke" in our files must fail a test. The SQL Editor and the files run as an owner
// who skips the access rules but is no superuser, so what Supabase would refuse fails here too
const SUPABASE = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create role owner bypassrls;
  grant create on database postgres to owner;
  grant all on schema public to owner;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges for role owner in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges for role owner in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges for role owner in schema public grant all on sequences to anon, authenticated, service_role;

  create schema extensions;
  grant all on schema extensions to owner;
  create schema auth;
  grant usage on schema auth to anon, authenticated, owner;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;

  grant select, references, trigger on auth.users to owner;

  -- Storage keeps a row for each file. Its real tables have more columns, and checks of their own
  create schema storage;
  grant usage on schema storage to anon, authenticated, owner;
  create table storage.buckets (id text primary key, name text not null, public boolean);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text, owner_id text);
  alter table storage.objects enable row level security;
  alter table storage.objects owner to owner;
  grant all on storage.buckets to owner;
  grant all on storage.objects to anon, authenticated;

  create schema cron;
  grant usage on schema cron to owner;
  create function cron.schedule(text, text, text) returns bigint language sql as 'select 1::bigint';
`;
const PG_CRON = "create extension if not exists pg_cron with schema pg_catalog;";

// A database with our four files, or with other texts, such as the files of an older commit
export async function makeDatabase(files = FILES.map(readFile)) {
  const db = await PGlite.create({ extensions: { btree_gist } });
  await db.exec(SUPABASE);
  for (const file of files) await runAsOwner(db, file.replace(PG_CRON, ""));
  return db;
}

// Run SQL like the owner of the app does in the SQL Editor
export async function runAsOwner(db, sql) {
  await db.exec("set role owner");
  try {
    await db.exec(sql);
  } catch (error) {
    await db.exec("rollback");
    throw error;
  } finally {
    await db.exec("reset role");
  }
}

// Add a login, as signing up does. Answers its id
export async function signUp(db, email, { confirmed = true } = {}) {
  const { rows } = await db.query(
    "insert into auth.users (email, email_confirmed_at) values ($1, case when $2 then now() end) returning id",
    [email, confirmed],
  );
  return rows[0].id;
}

// From here to the end of the transaction this login asks, as through our server. Without one it is a guest
async function signIn(tx, login) {
  await tx.query("select set_config('request.jwt.claims', $1, true)", [login ? JSON.stringify({ sub: login }) : ""]);
  await tx.exec(`set local role ${login ? "authenticated" : "anon"}`);
}

// Do something with this login, and keep what it changed
export const runAs = (db, login, work) =>
  db.transaction(async (tx) => {
    await signIn(tx, login);
    return work(tx);
  });

// Do something with this login and undo it. Answers { rows, affectedRows } or { error }. `before` is SQL that
// runs first and `check` runs before the undo, both with full rights. Without triggers only the access rules decide, because links between tables are triggers too
export async function tryAs(db, login, sql, values = [], { triggers = true, before, check } = {}) {
  const answer = {};
  await db.transaction(async (tx) => {
    await tx.exec("set local session_replication_role = replica");
    if (before) await tx.exec(before);
    if (triggers) await tx.exec("set local session_replication_role = origin");
    await tx.exec("savepoint before_the_try");
    await signIn(tx, login);
    try {
      const { rows, affectedRows } = await tx.query(sql, values);
      Object.assign(answer, { rows, affectedRows });
    } catch (error) {
      answer.error = error;
      await tx.exec("rollback to savepoint before_the_try");
    }
    await tx.exec("reset role");
    if (check) answer.checked = await check(tx);
    await tx.rollback();
  });
  return answer;
}

// Insert one row and answer it. Only the columns that are given, like our server does
export async function insert(tx, table, row) {
  const columns = Object.keys(row);
  const places = columns.map((_, index) => `$${index + 1}`);
  const { rows } = await tx.query(
    `insert into public.${table} (${columns.map((name) => `"${name}"`)}) values (${places}) returning *`,
    Object.values(row),
  );
  return rows[0];
}

export const getOne = async (db, sql, values) => (await db.query(sql, values)).rows[0];
