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
  policies: `select schemaname || ' ' || tablename || ' ' || policyname || ' ' || permissive || ' ' || roles::text || ' ' || cmd || ' ' || coalesce(qual, '') || ' ' || coalesce(with_check, '') as line
    from pg_policies where schemaname in ('public', 'storage')`,
  triggers: `select pg_get_triggerdef(oid) || ' ' || tgenabled::text as line from pg_trigger where not tgisinternal`,
  functions: `select pg_get_functiondef(oid) || ' ' || (select string_agg(allowed, ' ' order by allowed) from unnest(proacl::text[]) allowed) as line
    from pg_proc where pronamespace = 'public'::regnamespace`,
  storage: `select id || ' ' || name || ' ' || public as line from storage.buckets
    union all select 'rules on objects ' || relrowsecurity from pg_class where oid = 'storage.objects'::regclass`,
  extensions: "select extname || ' ' || extnamespace::regnamespace as line from pg_extension",
};

export async function describeDatabase(db) {
  const parts = {};
  for (const [name, sql] of Object.entries(PARTS)) {
    parts[name] = (await db.query(sql)).rows.map(({ line }) => line).sort();
  }
  return parts;
}
