// The picture of a number card that changes over time: a caption that says what is counted, and below it one column for each
// week with its number on top and its name below. A week without anything is a flat grey line with 0.
// columns: { label, value }, the oldest first
export function StatCardColumns({ caption, columns }) {
  const highest = Math.max(...columns.map((column) => column.value), 1);

  return (
    <>
      <p className="text-xs leading-none text-muted-foreground">{caption}</p>
      <ul className="mt-2 grid flex-1 auto-cols-fr grid-flow-col grid-rows-[minmax(0,1fr)_auto] gap-x-2 gap-y-1.5 text-center text-xs leading-none @max-[9rem]:gap-x-1">
        {columns.map(({ label, value }) => (
          <li key={label} className="contents">
            {/* The padding keeps room for the number on the highest column */}
            <div className="flex flex-col justify-end pt-4">
              <span className="-mt-4 h-4 font-semibold tabular-nums">{value}</span>
              <div
                aria-hidden="true"
                className={value > 0 ? "rounded-sm bg-chart-1" : "h-1 rounded-sm bg-track"}
                style={value > 0 ? { height: `${(value / highest) * 100}%` } : undefined}
              />
            </div>
            <span className="text-muted-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
