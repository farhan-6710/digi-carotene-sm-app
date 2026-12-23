import { Pencil } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { buildDetailSections, missingLeadFields } from "@/utils/crm/leadDetailRowsUtils";
import { Button } from "@/components/ui/button";

// What else is known about a lead. The empty fields stand together in one line, so the team knows what to ask
export function LeadDetailsCard({ lead, onEdit }) {
  const { picklistLabel } = useCrmConfig();
  const sections = buildDetailSections(lead, picklistLabel).filter((section) => section.rows.length > 0);
  const missing = missingLeadFields(lead, picklistLabel);

  return (
    <FadeIn as="section" className="overflow-hidden raised-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <h2 className="section-title">Details</h2>
        {onEdit ? (
          <Button type="button" size="sm" variant="ghost" onClick={onEdit}>
            <Pencil aria-hidden="true" /> Edit
          </Button>
        ) : null}
      </div>
      {sections.map((section) => (
        <div key={section.title} className="space-y-2.5 border-b border-border/60 px-4 py-3 last:border-b-0 sm:px-5">
          <h3 className="text-xs font-medium text-muted-foreground">{section.title}</h3>
          <dl className="space-y-2">
            {section.rows.map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-4 text-sm">
                <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
                <dd className="flex min-w-0 flex-wrap justify-end gap-1 text-right font-medium [overflow-wrap:anywhere] text-foreground">
                  {row.list
                    ? row.list.map((item) => (
                        <span key={item} className="rounded-full bg-muted px-2 py-0.5 text-xs">{item}</span>
                      ))
                    : row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {missing.length > 0 ? (
        <p className="px-4 py-3 text-xs text-muted-foreground sm:px-5">
          <span className="font-semibold text-foreground">Still missing:</span> {missing.join(", ")}
        </p>
      ) : null}
    </FadeIn>
  );
}
