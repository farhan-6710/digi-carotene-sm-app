// The picture of a number card that asks "How far are we?": one bar, filled as far as the work is done, and in words below
// it what is left. parts: { label, value, color }, the done part first. The big number already says how many are done
export function StatCardProgress({ parts }) {
  const [done, ...open] = parts;
  const total = parts.reduce((sum, part) => sum + part.value, 0);

  return (
    <>
      <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-track">
        {done.value > 0 ? (
          <div className="h-full" style={{ width: `${(done.value / total) * 100}%`, backgroundColor: done.color }} />
        ) : null}
      </div>
      <ul className="mt-3 flex min-h-4 flex-wrap gap-x-4 gap-y-1.5 text-xs leading-none">
        {open
          .filter((part) => part.value > 0)
          .map((part) => (
            <li key={part.label} className="flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: part.color }} />
              <span>
                <span className="font-semibold tabular-nums">{part.value}</span> {part.label.toLowerCase()}
              </span>
            </li>
          ))}
      </ul>
    </>
  );
}
