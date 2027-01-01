// The picture of a number card that is made of parts: one bar cut into coloured pieces, and below it the name and number
// of each part. parts: { key, label, value, color }, the same as for DonutChart. color: such as "var(--chart-1)"
export function StatCardBar({ parts }) {
  const shown = parts.filter((part) => part.value > 0);

  return (
    <div className="space-y-2.5">
      <div aria-hidden="true" className="flex h-2 gap-0.5">
        {shown.map((part) => (
          <span
            key={part.key}
            className="min-w-1 rounded-full"
            style={{ flexGrow: part.value, flexBasis: 0, backgroundColor: part.color }}
          />
        ))}
        {shown.length === 0 ? <span className="flex-1 rounded-full bg-track" /> : null}
      </div>

      {/* Two columns, or one when the card is narrow */}
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(6rem,1fr))] gap-x-4 gap-y-1 text-xs">
        {parts.map((part) => (
          <div key={part.key} className="flex items-baseline gap-1.5">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
            <dt className="min-w-0 text-muted-foreground wrap-anywhere">{part.label}</dt>
            <dd className="ml-auto font-semibold tabular-nums">{part.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
