import type { LeadInfoCardProps } from "@/features/crm/types/leadDetailComponents";
import { DetailRow } from "@/shared/components/DetailRow";
import { EmptyDash } from "@/shared/components/EmptyDash";

/** Titled card of label / value rows; blank values show a dash. */
export function LeadInfoCard({ title, rows, children }: LeadInfoCardProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <h2 className="border-b border-border px-5 py-3 text-sm font-semibold text-foreground sm:px-6">{title}</h2>
      <div className="divide-y divide-border/60">
        {rows.map((row) => (
          <DetailRow key={row.label} label={row.label} value={row.value || <EmptyDash />} />
        ))}
      </div>
      {children}
    </section>
  );
}
