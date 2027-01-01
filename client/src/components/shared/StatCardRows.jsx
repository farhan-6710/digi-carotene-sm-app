// The picture of a number card that compares a few groups: one line for each with its name, a bar and its number.
// The longest bar is the largest group. rows: { label, value, color }, see StatCardBar
export function StatCardRows({ rows }) {
  const largest = Math.max(...rows.map((row) => row.value), 1);

  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 text-xs leading-none">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="whitespace-nowrap text-muted-foreground">{row.label}</dt>
          <dd aria-hidden="true" className="h-2.5 rounded-sm bg-track/50">
            {row.value > 0 ? (
              <span
                className="block h-full min-w-1 rounded-sm"
                style={{ width: `${(row.value / largest) * 100}%`, backgroundColor: row.color }}
              />
            ) : null}
          </dd>
          <dd className="text-right font-semibold tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
