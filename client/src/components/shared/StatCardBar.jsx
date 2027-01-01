import { StatCardLegend } from "@/components/shared/StatCardLegend";

// The picture of a number card that is made of parts: one thick bar cut into coloured pieces, with their names and numbers
// below it. parts: { label, value, color }. color: such as "var(--chart-1)"
export function StatCardBar({ parts }) {
  const shown = parts.filter((part) => part.value > 0);

  return (
    <>
      <div aria-hidden="true" className="mb-2.5 flex max-h-8 min-h-3 flex-1 gap-0.5">
        {shown.map((part) => (
          <span
            key={part.label}
            className="min-w-1.5 rounded-sm"
            style={{ flexGrow: part.value, flexBasis: 0, backgroundColor: part.color }}
          />
        ))}
        {shown.length === 0 ? <span className="flex-1 rounded-sm bg-track" /> : null}
      </div>
      <StatCardLegend parts={parts} />
    </>
  );
}
