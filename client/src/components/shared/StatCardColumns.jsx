const sumOf = (parts) => parts.reduce((sum, part) => sum + part.value, 0);

// The picture of a number card that is spread over groups, such as the weeks of a month: one small column for each, cut
// into coloured parts. Without anything it is a flat grey line. columns: { label, shortLabel, parts }, a narrow card shows
// the short label. parts: see StatCardBar
export function StatCardColumns({ columns }) {
  const highest = Math.max(...columns.map(({ parts }) => sumOf(parts)), 1);

  return (
    <ul className="flex flex-1 gap-1.5 text-center text-xs leading-none text-muted-foreground">
      {columns.map(({ label, shortLabel, parts }) => (
        <li key={label} className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div aria-hidden="true" className="relative flex-1">
            <div
              className="absolute inset-x-0 bottom-0 flex min-h-1 flex-col-reverse gap-px overflow-hidden rounded-sm bg-track"
              style={{ height: `${(sumOf(parts) / highest) * 100}%` }}
            >
              {parts
                .filter((part) => part.value > 0)
                .map((part) => (
                  <span key={part.label} style={{ flexGrow: part.value, flexBasis: 0, backgroundColor: part.color }} />
                ))}
            </div>
          </div>
          <span className="whitespace-nowrap @max-[11rem]:hidden">{label}</span>
          <span className="hidden @max-[11rem]:inline">{shortLabel}</span>
          <span className="sr-only">: {sumOf(parts)}</span>
        </li>
      ))}
    </ul>
  );
}
