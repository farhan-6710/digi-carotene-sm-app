// The picture of a number card that is made of parts: one bar cut into coloured pieces. The card says in words what they are.
// parts: { label, value, color }. color: such as "var(--chart-1)"
export function StatCardBar({ parts }) {
  const shown = parts.filter((part) => part.value > 0);

  return (
    <div aria-hidden="true" className="flex h-4 gap-0.5">
      {shown.map((part) => (
        <span
          key={part.label}
          className="min-w-1.5 rounded-sm"
          style={{ flexGrow: part.value, flexBasis: 0, backgroundColor: part.color }}
        />
      ))}
      {shown.length === 0 ? <span className="flex-1 rounded-sm bg-track" /> : null}
    </div>
  );
}
