import { DataTableRow } from "@/components/shared/DataTableRow";

// One row of a table of numbers. On a phone the numbers stand three in a row under the name, at the same place in every row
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
        <dl className="mt-1.5 flex flex-wrap gap-y-1.5">
          {numbers.map((number) => (
            <div key={number.id} className="flex w-1/3 flex-col justify-end pr-3 sm:w-1/5">
              <dt className="text-xs leading-tight text-muted-foreground">{number.label}</dt>
              <dd className="tabular-nums">{number.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );

  return row.to ? <DataTableRow to={row.to}>{content}</DataTableRow> : <div>{content}</div>;
}
