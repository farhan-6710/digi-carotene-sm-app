import { StatCardLegend } from "@/components/shared/StatCardLegend";

const sumOf = (parts) => parts.reduce((sum, part) => sum + part.value, 0);

// One column: its bar from the bottom up, with its number on top. Without anything it is a flat grey line.
// share: how high it is, from 0 to 1. A narrow card has no room for the number, so there only a screen reader says it
function Column({ parts, share }) {
  const total = sumOf(parts);

  return (
    <div className="relative mt-4 flex-1 @max-[11rem]:mt-0">
      <div className="absolute inset-x-0 bottom-0 min-h-1" style={{ height: `${share * 100}%` }}>
        {total > 0 ? (
          <span className="absolute inset-x-0 bottom-full pb-1 font-semibold tabular-nums @max-[11rem]:sr-only">{total}</span>
        ) : null}
        <div aria-hidden="true" className="flex h-full min-h-1 flex-col-reverse gap-px overflow-hidden rounded-sm bg-track">
          {parts
            .filter((part) => part.value > 0)
            .map((part) => (
              <span key={part.label} style={{ flexGrow: part.value, flexBasis: 0, backgroundColor: part.color }} />
            ))}
        </div>
      </div>
    </div>
  );
}

// The picture of a number card that is spread over groups, such as the weeks of a month: one small column for each, cut
// into the same parts as the legend. columns: { label, shortLabel, parts }, a narrow card shows the short label.
// legend: the parts of all columns together, see StatCardBar
export function StatCardColumns({ columns, legend }) {
  const highest = Math.max(...columns.map(({ parts }) => sumOf(parts)), 1);

  return (
    <>
      <ul className="mb-2 flex flex-1 gap-1.5 text-center text-xs leading-none">
        {columns.map(({ label, shortLabel, parts }) => (
          <li key={label} className="flex min-w-0 flex-1 flex-col gap-1">
            <Column parts={parts} share={sumOf(parts) / highest} />
            <span className="whitespace-nowrap text-muted-foreground @max-[11rem]:hidden">{label}</span>
            <span className="hidden text-muted-foreground @max-[11rem]:inline">{shortLabel}</span>
          </li>
        ))}
      </ul>
      <StatCardLegend parts={legend} />
    </>
  );
}
