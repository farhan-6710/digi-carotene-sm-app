import { DataTableRow } from "@/components/shared/DataTableRow";

// One row of a table of numbers. On a phone the numbers are short lines under the name, so many days fit on the screen
export function MetricsTableRow({ row, columns, formatMetric, gridStyle }) {
  const numbers = columns.map((column) => ({ ...column, text: formatMetric(row.metrics, column) }));

  const content = (
    <>
      <div className="hidden md:block">
        <div className="grid items-center gap-4 px-4 py-3 sm:px-5" style={gridStyle}>
          {row.leading.map((cell, index) => (
            <div key={index} className={index === 0 ? "min-w-0 font-semibold wrap-anywhere" : "min-w-0"}>
              {cell}
            </div>
          ))}
          {numbers.map((number) => (
            <div key={number.id} className="text-right tabular-nums">
              {number.text}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 md:hidden">
        <div className="flex items-start justify-between gap-3">
          {/* The genders below an age have no first text */}
          <span className="min-w-0 font-semibold wrap-anywhere">{row.leading[0] || row.leading[1]}</span>
          {row.leading[0] && row.leading[1] ? <span className="shrink-0">{row.leading[1]}</span> : null}
        </div>
        <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
          {numbers.map((number) => (
            <div key={number.id} className="flex items-baseline gap-1.5">
              <dt className="text-xs text-muted-foreground">{number.label}</dt>
              <dd className="tabular-nums">{number.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );

  return row.to ? <DataTableRow to={row.to}>{content}</DataTableRow> : <div>{content}</div>;
}
