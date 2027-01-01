// The words below a picture of a number card: the colour, name and number of each part. parts: see StatCardBar.
// A part with 0 is left out, unless there is nothing at all
export function StatCardLegend({ parts }) {
  const withNumber = parts.filter((part) => part.value > 0);
  const shown = withNumber.length > 0 ? withNumber : parts;

  return (
    <dl className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
      {shown.map((part) => (
        <div key={part.label} className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
          <dt className="text-muted-foreground">{part.label}</dt>
          <dd className="font-semibold tabular-nums">{part.value}</dd>
        </div>
      ))}
    </dl>
  );
}
