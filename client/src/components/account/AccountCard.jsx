import { FadeIn } from "@/components/shared/FadeIn";

// A card on the account page: a title, then label and value in rows. rows: { label, value, hint }. children: below them
export function AccountCard({ title, rows, children }) {
  return (
    <FadeIn as="section" className="card-surface">
      <h2 className="border-b px-4 py-4 section-title sm:px-5">{title}</h2>
      <dl className="divide-y">
        {rows.map(({ label, value, hint }) => (
          <div key={label} className="px-4 py-3 sm:px-5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 wrap-anywhere">{value}</dd>
            {hint ? <dd className="mt-0.5 text-xs text-muted-foreground">{hint}</dd> : null}
          </div>
        ))}
      </dl>
      {children ? <div className="border-t px-4 py-4 sm:px-5">{children}</div> : null}
    </FadeIn>
  );
}
