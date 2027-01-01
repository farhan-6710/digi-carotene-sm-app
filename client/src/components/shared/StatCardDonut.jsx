const FULL_CIRCLE = 100;
const GAP = 3;

// The ring: one piece for each part, clockwise from the top. Without anything it is a grey ring
function Donut({ parts }) {
  const shown = parts.filter((part) => part.value > 0);
  const total = shown.reduce((sum, part) => sum + part.value, 0);
  const toLength = (pieces) => (pieces.reduce((sum, part) => sum + part.value, 0) / total) * FULL_CIRCLE;
  const circle = { cx: 20, cy: 20, r: 16, fill: "none", strokeWidth: 7 };

  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="size-18 shrink-0 -rotate-90">
      {shown.length === 0 ? <circle {...circle} className="stroke-track" /> : null}
      {shown.map((part, index) => (
        <circle
          key={part.label}
          {...circle}
          pathLength={FULL_CIRCLE}
          stroke={part.color}
          // A single part is the whole ring, without a gap
          strokeDasharray={shown.length > 1 ? `${Math.max(toLength([part]) - GAP, 1)} ${FULL_CIRCLE}` : undefined}
          strokeDashoffset={-toLength(shown.slice(0, index))}
        />
      ))}
    </svg>
  );
}

// The picture of a number card that is made of parts: a small ring, and beside it each part with its word and its number.
// On a narrow card the ring stands above the words. parts: { label, value, color }
export function StatCardDonut({ parts }) {
  return (
    <div className="flex items-center gap-4 @max-[11rem]:flex-col @max-[11rem]:items-stretch @max-[11rem]:gap-2.5">
      <Donut parts={parts} />
      <dl className="grid grid-cols-[auto_auto_auto] items-center justify-start gap-x-2 gap-y-2 text-xs leading-none">
        {parts.map((part) => (
          <div key={part.label} className="contents">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
            <dt className="whitespace-nowrap">{part.label}</dt>
            <dd className="pl-1 text-right font-semibold tabular-nums">{part.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
