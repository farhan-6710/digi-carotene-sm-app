import { Download } from "lucide-react";

import type { LeadImportSummaryStepProps } from "@/features/crm/types/boardImportComponents";
import { Button } from "@/shared/ui/button";

export function LeadImportSummaryStep({ summary, onDownloadFailed }: LeadImportSummaryStepProps) {
  const stats = [
    { label: "Created", value: summary.created },
    { label: "Updated", value: summary.updated },
    { label: "Skipped", value: summary.skipped },
    { label: "Failed", value: summary.failed.length },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-muted/40 px-3 py-3 text-center">
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
      {summary.failed.length > 0 ? (
        <Button type="button" variant="outline" className="rounded-full" onClick={onDownloadFailed}>
          <Download className="size-4" /> Download failed rows (CSV)
        </Button>
      ) : null}
    </div>
  );
}
