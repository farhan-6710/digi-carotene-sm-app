import { TABLE_HEADER_CLASS } from "@/constants/shared/tableHeader";
import { cn } from "@/lib/utils";

// More columns than this do not fit on a phone
const MAX_COLUMNS = 3;

// A table in an answer. One with many columns becomes a list: each row with its name, and the values below it
export function AssistantTable({ head, rows, renderCell }) {
  if (head.length > MAX_COLUMNS) {
    return (
      <ul className="divide-y rounded-md border">
        {rows.map(([name, ...values], rowIndex) => (
          <li key={rowIndex} className="px-3 py-2.5">
            <p className="font-semibold">{renderCell(name)}</p>
            <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              {values.map((value, index) => (
                <div key={index} className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{renderCell(head[index + 1] ?? "")}</dt>
                  <dd className="text-right tabular-nums">{renderCell(value)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <table className="w-full text-left [&_:is(td,th):not(:first-child)]:text-right [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2">
        <thead className={cn("border-b", TABLE_HEADER_CLASS)}>
          <tr>{head.map((cell, index) => <th key={index} scope="col">{renderCell(cell)}</th>)}</tr>
        </thead>
        <tbody className="divide-y tabular-nums">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>{row.map((cell, index) => <td key={index}>{renderCell(cell)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
