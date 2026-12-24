import { FadeIn } from "@/components/shared/FadeIn";

// The quiet facts of a record, in the column on the right, or below the work on a small screen: an icon and the label
// on the left, the value beside it. details: { label, value, icon, hint, action }, only label and value are needed.
// action: a button that belongs to the fact. text: a longer text below them
export function DetailsCard({ title = "Details", details, text }) {
  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="px-4 pt-4 pb-1 section-title sm:px-5">{title}</h2>
      <dl className="px-4 pb-3 sm:px-5">
        {details.map(({ label, value, icon: Icon, hint, action }) => (
          <div key={label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-x-3 py-2">
            <dt className="flex items-baseline gap-2 text-xs text-muted-foreground">
              {Icon ? <Icon className="size-4 shrink-0 self-center" aria-hidden="true" /> : null}
              {label}
            </dt>
            <dd className="min-w-0 wrap-anywhere">
              {value}
              {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
              {action ? <span className="block pt-1.5">{action}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      {text?.trim() ? (
        <p className="border-t px-4 py-4 wrap-anywhere whitespace-pre-wrap text-muted-foreground sm:px-5">{text.trim()}</p>
      ) : null}
    </FadeIn>
  );
}
