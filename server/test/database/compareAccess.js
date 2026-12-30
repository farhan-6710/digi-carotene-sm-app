// What a login may read, add, change and delete, as text. To compare two sets of access rules
import { tryAs } from "./testDatabase";

// These statements reach every row that the login may read, change or delete
export function readsAndSetWrites(table, keyColumns) {
  const key = keyColumns.join();
  return [
    `select md5(r::text) as key from public.${table} r`,
    `update public.${table} set ${keyColumns[0]} = ${keyColumns[0]} returning concat_ws(',', ${key}) as key`,
    `delete from public.${table} returning concat_ws(',', ${key}) as key`,
  ];
}

// The rows that such a statement reached, or its error. Without triggers, so the access rules alone decide
export async function getReachableRows(db, login, sql) {
  const { rows, error } = await tryAs(db, login, sql, [], { triggers: false });
  return error ? `${error.code} ${error.message}` : rows.map(({ key }) => key).sort().join(" ");
}

// Runs each statement, notes "1 row" or the error, and undoes it
const TRY_FUNCTION = `
  create schema if not exists tests;
  grant usage on schema tests to anon, authenticated;
  create or replace function tests.try_all(statements text[]) returns text[] language plpgsql as $$
  declare v_answers text[] := '{}'; v_answer text; v_count int; v_sql text;
  begin
    foreach v_sql in array statements loop
      begin
        execute v_sql;
        get diagnostics v_count = row_count;
        raise exception using errcode = 'UNDO1', message = v_count || ' row';
      exception when others then
        v_answer := case when sqlstate = 'UNDO1' then sqlerrm else sqlstate || ' ' || sqlerrm end;
      end;
      v_answers := v_answers || v_answer;
    end loop;
    return v_answers;
  end $$;`;

// One row at a time: a copy of the row, each of its ids replaced by the id of another row, and each of its ids emptied.
// With and without "returning", because that also asks the rules for reading
export async function getTries(db, tables, keys, rowsPerTable) {
  await db.exec(TRY_FUNCTION);
  const tries = [];
  for (const table of tables) {
    const { rows } = await db.query(`select to_jsonb(r) as row from public.${table} r order by md5(r::text) limit ${rowsPerTable + 1}`);
    for (const [index, { row }] of rows.slice(0, rowsPerTable).entries()) {
      const other = rows[index + 1]?.row ?? row;
      const copy = JSON.stringify({ ...row, ...(typeof row.id === "string" && { id: "00000000-0000-4000-8000-000000000001" }) });
      const isThis = keys[table].map((column) => `${column} = '${row[column]}'`).join(" and ");
      const statements = [
        `insert into public.${table} select * from jsonb_populate_record(null::public.${table}, '${copy.replaceAll("'", "''")}')`,
        ...Object.keys(row).filter((column) => column.endsWith("_id") || column === "created_by").flatMap((column) => [
          ...(other[column] && other[column] !== row[column] ? [`update public.${table} set ${column} = '${other[column]}' where ${isThis}`] : []),
          ...(row[column] ? [`update public.${table} set ${column} = null where ${isThis}`] : []),
        ]),
        `delete from public.${table} where ${isThis}`,
      ];
      tries.push(...statements.flatMap((sql) => [sql, `${sql} returning *`]));
    }
  }
  return tries;
}

// The answer to each of these statements for one login, without and with triggers
export async function tryAll(db, name, login, statements) {
  const answers = {};
  for (const triggers of [false, true]) {
    const { rows, error } = await tryAs(db, login, "select tests.try_all($1) as answers", [statements], { triggers });
    if (error) throw error;
    statements.forEach((sql, index) => (answers[`${name}, triggers ${triggers}: ${sql}`] = rows[0].answers[index]));
  }
  return answers;
}
