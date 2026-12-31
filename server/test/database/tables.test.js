import { beforeAll, describe, expect, test } from "vitest";
import { getKeyColumns, getLinks, getLooseIdColumns, getTables } from "./catalog";
import { makeOrganisation } from "./fillOrganisation";
import { makeDatabase, tryAs } from "./testDatabase";

// Every table, asked for by the database itself: people of organisation B try to reach the rows of organisation A
const db = await makeDatabase();
const tables = await getTables(db);
const links = await getLinks(db);
const NOT_ALLOWED = "42501";
const NOT_FOUND = "23503";

// Lists of ids have no link in Postgres, so this names their tables
const LISTS = {
  "dc_assignment_rules.member_ids": "dc_team_members",
  "dc_lead_meetings.attendee_ids": "dc_team_members",
  "dc_task_comments.mentioned_client_ids": "dc_clients",
  "dc_task_comments.mentioned_team_member_ids": "dc_team_members",
};

let b;
const rowsOfA = {};
const rowsOfB = {};
const keys = {};

const getRows = async (tx, table) => (await tx.query(`select to_jsonb(r) as row from public.${table} r`)).rows.map(({ row }) => row);
const toKey = (table, row) => keys[table].map((column) => row[column]).join();
const onlyOfA = (table, rows) => rows.filter((row) => rowsOfA[table].some((one) => toKey(table, one) === toKey(table, row)));
const matchKey = (table, row) => keys[table].map((column) => `${column} = '${row[column]}'`).join(" and ");

// Insert a whole row that is written as JSON
const insertRow = (table) => `insert into public.${table} select * from jsonb_populate_record(null::public.${table}, $1)`;
// The same row with another id, unless its id is made of other columns
const copyRow = (row) => ({
  ...row,
  ...(typeof row.id === "string" && { id: crypto.randomUUID() }),
  ...(typeof row.id === "number" && { id: row.id + 1000 }),
});

beforeAll(async () => {
  await makeOrganisation(db, "a");
  for (const table of tables) {
    keys[table] = await getKeyColumns(db, table);
    rowsOfA[table] = await getRows(db, table);
  }
  b = await makeOrganisation(db, "b");
  for (const table of tables) {
    const rows = await getRows(db, table);
    rowsOfB[table] = rows.filter((row) => !onlyOfA(table, [row]).length);
  }
});

test("every table has access rules switched on", async () => {
  const { rows } = await db.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
  expect(rows).toEqual([]);
});

test("a guest reaches no table", async () => {
  for (const table of tables) {
    const { rows, error } = await tryAs(db, null, `select 1 from public.${table}`);
    expect(rows ?? error.code, table).toEqual(rows ? [] : NOT_ALLOWED);
  }
});

describe.each(tables)("%s", (table) => {
  test("both organisations have a row in it, so the tests below mean something", () => {
    expect(rowsOfA[table].length, "add one in fillOrganisation.js").toBeGreaterThan(0);
    expect(rowsOfB[table].length).toBeGreaterThan(0);
  });

  // Without triggers, so this tests the access rules alone. A query without a filter tries every row
  describe.each(["admin", "memberLogin", "clientLogin"])("%s of the other organisation", (login) => {
    const tryIt = (sql, values, check) => tryAs(db, b[login], sql, values, { triggers: false, check });

    test("reads nothing", async () => {
      const { rows, error } = await tryIt(`select to_jsonb(r) as row from public.${table} r`);
      expect(error).toBeUndefined();
      expect(onlyOfA(table, rows.map(({ row }) => row))).toEqual([]);
    });

    test("changes nothing", async () => {
      const { rows } = await db.query(
        `select attname, atttypid::regtype::text as type from pg_attribute
         where attrelid = $1::regclass and attnum > 0 and not attisdropped and has_column_privilege('authenticated', attrelid, attnum, 'update')
         order by array_position(array['timestamp with time zone', 'integer', 'text'], atttypid::regtype::text), attname = 'phone' desc`,
        [`public.${table}`],
      );
      // Where no column may be changed, any column shows it
      const { attname, type } = rows[0] ?? { attname: keys[table][0], type: "none" };
      const value = { "timestamp with time zone": "now()", integer: "1", none: "null" }[type] ?? "'user'";
      const { error, checked } = await tryIt(`update public.${table} set ${attname} = ${value}`, [], (tx) => getRows(tx, table));
      expect(error?.code ?? NOT_ALLOWED).toBe(NOT_ALLOWED);
      expect(onlyOfA(table, checked)).toEqual(rowsOfA[table]);
    });

    test("deletes nothing", async () => {
      const { error, checked } = await tryIt(`delete from public.${table}`, [], (tx) => getRows(tx, table));
      expect(error?.code ?? NOT_ALLOWED).toBe(NOT_ALLOWED);
      expect(onlyOfA(table, checked)).toEqual(rowsOfA[table]);
    });

    test("adds nothing", async () => {
      for (const row of rowsOfA[table]) {
        const { error } = await tryIt(insertRow(table), [JSON.stringify(copyRow(row))]);
        expect(error?.code, `${table}: ${JSON.stringify(row)}`).toBe(NOT_ALLOWED);
      }
    });
  });
});

// Rows without organisation_id belong to their task, lead, project, plan or account. Here the access rules alone must keep
// them there. dc_task_comment_reads is not in it: it says only what the person has read, and its trigger does the same
const PARENTS = ["task_id", "lead_id", "project_id", "production_plan_id", "ad_account_id", "organic_account_id", "account_id"];
const hasOwnColumn = new Set(links.filter(({ column }) => column === "organisation_id").map(({ table }) => table));
const children = links.filter(({ table, column }) => PARENTS.includes(column) && !hasOwnColumn.has(table) && table !== "dc_task_comment_reads");

test.each(children)("the rules of $table refuse another $column", async ({ table, column, target }) => {
  expect(children.length).toBeGreaterThan(20);
  for (const login of ["admin", "clientLogin"]) {
    // Without a filter, because Postgres also checks the rules for reading as soon as a filter reads the row
    const answer = await tryAs(db, b[login], `update public.${table} set ${column} = $1`, [rowsOfA[target][0].id], { triggers: false });
    expect(answer.error?.code ?? answer.affectedRows).toBe(answer.error ? NOT_ALLOWED : 0);
  }
});

test("each column with ids that Postgres does not link is known here", async () => {
  // The history names a lead or a client that may be deleted already. Only triggers write that id
  expect(await getLooseIdColumns(db)).toEqual([...Object.keys(LISTS), "dc_audit_log.entity_id"].sort());
});

// The rows of B with something of A in them: moved to another organisation, or naming its people, clients and work
const lists = Object.entries(LISTS).map(([name, target]) => ({ table: name.split(".")[0], column: name.split(".")[1], target, isList: true }));

describe.each([...links, ...lists])("$table: $column", ({ table, column, target, isList }) => {
  // The value of A, and a row of B that fills this column, or any row
  const getTry = () => {
    const id = rowsOfA[target][0].id ?? rowsOfA[target][0].organisation_id;
    const filled = rowsOfB[table].find((row) => (isList ? row[column].length : row[column]));
    return { row: filled ?? rowsOfB[table][0], value: isList ? [id] : id };
  };
  // Two rules answer before the ones for organisations. A subtask takes the project of its parent, which is not there
  const ONLY_THE_APPROVAL = "You can only change the client approval.";
  const isHiddenParent = (error) => column === "parent_id" && error.code === "23502";
  const expectRefused = ({ error, affectedRows, checked }, value) => {
    if (error && error.message !== ONLY_THE_APPROVAL && !isHiddenParent(error)) {
      return expect([NOT_ALLOWED, NOT_FOUND], error.message).toContain(error.code);
    }
    // Nothing was saved, or the database put its own value there, such as who created the row
    if (affectedRows) expect(checked).not.toEqual(value);
  };
  const getSaved = (row) => async (tx) =>
    (await tx.query(`select to_jsonb(r) -> '${column}' as value from public.${table} r where ${matchKey(table, row)}`)).rows[0]?.value;

  test.each(["admin", "clientLogin"])("%s can't change it to something of another organisation", async (login) => {
    const { row, value } = getTry();
    const answer = await tryAs(db, b[login], `update public.${table} set ${column} = $1 where ${matchKey(table, row)}`, [value], { check: getSaved(row) });
    expectRefused(answer, value);
  });

  test.each(["admin", "clientLogin"])("%s can't add a row with something of another organisation", async (login) => {
    const { row, value } = getTry();
    const copy = copyRow({ ...row, [column]: value });
    // Without the first row, so the refusal is not about two rows that are the same
    const before = `delete from public.${table} where ${matchKey(table, row)}`;
    expectRefused(await tryAs(db, b[login], insertRow(table), [JSON.stringify(copy)], { before, check: getSaved(copy) }), value);
  });
});
