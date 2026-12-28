// Asks the database itself which tables, links and functions it has. So a new one that no test covers makes a test fail

// All tables
export async function getTables(db) {
  const { rows } = await db.query("select tablename from pg_tables where schemaname = 'public' order by tablename");
  return rows.map(({ tablename }) => tablename);
}

// The columns of the primary key of a table
export async function getKeyColumns(db, table) {
  const { rows } = await db.query(
    `select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
     where i.indrelid = $1::regclass and i.indisprimary order by a.attname`,
    [`public.${table}`],
  );
  return rows.map(({ attname }) => attname);
}

// All links from a column to a table: { table, column, target }
export async function getLinks(db) {
  const { rows } = await db.query(
    `select c.conrelid::regclass::text as "table", a.attname as "column", c.confrelid::regclass::text as target
     from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and c.connamespace = 'public'::regnamespace and c.confrelid <> 'auth.users'::regclass
     order by 1, 2`,
  );
  return rows;
}

// The columns with ids that are not a link for Postgres: lists of ids, and ids without a rule
export async function getLooseIdColumns(db) {
  const { rows } = await db.query(
    `select a.attrelid::regclass || '.' || a.attname as name
     from pg_attribute a join pg_class t on t.oid = a.attrelid and t.relkind = 'r'
     where t.relnamespace = 'public'::regnamespace and a.atttypid in ('uuid'::regtype, 'uuid[]'::regtype) and not a.attisdropped
       and not exists (select 1 from pg_constraint c
         where c.conrelid = a.attrelid and c.contype in ('f', 'p') and a.attnum = any (c.conkey))
     order by 1`,
  );
  return rows.map(({ name }) => name);
}

// The functions that a role may call
export async function getCallableFunctions(db, role) {
  const { rows } = await db.query(
    `select proname from pg_proc
     where pronamespace = 'public'::regnamespace and has_function_privilege($1, oid, 'execute')
     order by proname`,
    [role],
  );
  return rows.map(({ proname }) => proname);
}
