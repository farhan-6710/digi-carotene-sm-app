import { FadeIn } from "@/components/shared/FadeIn";

// The most important facts of a record, side by side under the name, such as those of a task.
// facts: { label, value, hint, action }. action: a button that belongs to the fact
export function KeyFacts({ facts }) {
  return (
    <FadeIn as="dl" className="grid grid-cols-2 raised-card gap-px overflow-hidden [--face:var(--border)] lg:grid-cols-4">
      {facts.map(({ label, value, hint, action }) => (
        <div key={label} className="min-w-0 space-y-1 bg-card px-4 py-4 sm:px-5">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="section-title wrap-anywhere">{value}</dd>
          {hint ? <dd className="text-xs text-muted-foreground wrap-anywhere">{hint}</dd> : null}
          {action ? <dd className="pt-1.5">{action}</dd> : null}
        </div>
      ))}
    </FadeIn>
  );
}
