import { FadeIn } from "@/components/shared/FadeIn";
import { cn } from "@/lib/utils";

// The quiet facts of a record, in the column on the right, or below the work on a small screen: an icon, the
// label and the value in rows.
// details: { label, value, icon, hint, action }, only label and value are needed. action: a button that belongs to the fact. text: a longer text below them
export function DetailsCard({ title = "Details", details, text }) {
  return (
    <FadeIn as="section" className="@container raised-card">
      <h2 className="px-4 pt-4 pb-1 section-title sm:px-5">{title}</h2>
      <dl className="grid gap-x-6 px-4 pb-2 sm:px-5 @md:grid-cols-2">
        {details.map(({ label, value, icon: Icon, hint, action }) => (
          <div key={label} className={cn("py-2.5", Icon && "relative pl-7.5")}>
            <dt className="text-xs text-muted-foreground">
              {Icon ? <Icon className="absolute top-3.5 left-0 size-4" aria-hidden="true" /> : null}
              {label}
            </dt>
            <dd className="mt-0.5 wrap-anywhere">{value}</dd>
            {hint ? <dd className="text-xs text-muted-foreground wrap-anywhere">{hint}</dd> : null}
            {action ? <dd className="pt-1.5">{action}</dd> : null}
          </div>
        ))}
      </dl>
      {text?.trim() ? (
        <p className="border-t px-4 py-4 wrap-anywhere whitespace-pre-wrap text-muted-foreground sm:px-5">{text.trim()}</p>
      ) : null}
    </FadeIn>
  );
}
