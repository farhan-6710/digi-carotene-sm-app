// Names and values of a task in two columns. rows: { label, value }
export function TaskDetailRows({ rows }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
      {rows.map((row) => (
        <div key={row.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{row.label}</dt>
          <dd className="mt-0.5 wrap-anywhere">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
