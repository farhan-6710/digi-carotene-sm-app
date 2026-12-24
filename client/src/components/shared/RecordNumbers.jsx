import { cn } from "@/lib/utils";

// The few numbers that say how a record is doing, side by side inside RecordHero.
// numbers: { label, value, hint, isBad }. isBad: red, for what is late
export function RecordNumbers({ numbers }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none">
      {numbers.map(({ label, value, hint, isBad }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className={cn("mt-0.5 section-title tabular-nums wrap-anywhere", isBad && "text-destructive")}>{value}</dd>
          {hint ? <dd className="text-xs text-muted-foreground wrap-anywhere">{hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
