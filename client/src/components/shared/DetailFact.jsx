// One short fact in the line below the title of a record, such as when it is due. label: read out by a screen reader
export function RecordFact({ icon: Icon, label, children }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {Icon ? <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  );
}
