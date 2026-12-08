import { Pencil } from "lucide-react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDetailsCardProps } from "@/features/crm/types/leadDetailComponents";
import { buildDetailSections, missingLeadFields } from "@/features/crm/utils/leadDetailRowsUtils";
import { Button } from "@/shared/ui/button";

/** Deal and profile facts that are filled in; blank key fields collapse into one "Missing" line. */
export function LeadDetailsCard({ lead, onEdit }: LeadDetailsCardProps) {
  const { picklistLabel } = useCrmConfig();
  const sections = buildDetailSections(lead, picklistLabel).filter((section) => section.rows.length > 0);
  const missing = missingLeadFields(lead, picklistLabel);

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">Details</h2>
        {onEdit ? (
          <Button type="button" size="xs" variant="ghost" onClick={onEdit}>
            <Pencil aria-hidden="true" /> Edit
          </Button>
        ) : null}
      </div>
      {sections.map((section) => (
        <div key={section.title} className="space-y-2.5 border-b border-border/60 px-4 py-3 last:border-b-0 sm:px-5">
          <h3 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{section.title}</h3>
          <dl className="space-y-2">
            {section.rows.map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-4 text-sm">
                <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
                <dd className="flex min-w-0 flex-wrap justify-end gap-1 text-right font-medium break-words text-foreground">
                  {row.list
                    ? row.list.map((item) => (
                        <span key={item} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{item}</span>
                      ))
                    : row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {missing.length > 0 ? (
        <p className="bg-muted/30 px-4 py-3 text-xs text-muted-foreground sm:px-5">
          <span className="font-medium text-foreground">Missing:</span> {missing.join(", ")}
        </p>
      ) : null}
    </section>
  );
}
