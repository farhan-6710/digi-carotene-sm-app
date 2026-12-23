import { FadeIn } from "@/components/shared/FadeIn";

// The "Details" card of a client or team member: label and value in rows. details: { label, value }
export function DetailsCard({ details }) {
  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="border-b px-4 py-4 section-title sm:px-5">Details</h2>
      <dl className="divide-y">
        {details.map(({ label, value }) => (
          <div key={label} className="px-4 py-3 sm:px-5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </FadeIn>
  );
}
