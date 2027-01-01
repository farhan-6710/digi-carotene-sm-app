import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/utils/leads/csv";

// The last step of the import: what was saved, and the rows that were not as a file
export function LeadImportSummaryStep({ summary, headers }) {
  const stats = [
    { label: "Created", value: summary.created },
    { label: "Updated", value: summary.updated },
    { label: "Skipped", value: summary.skipped },
    { label: "Failed", value: summary.failed.length },
  ];

  const downloadFailed = () =>
    downloadCsv("import-failed-rows.csv", [
      [...headers, "Error"],
      ...summary.failed.map((row) => [...row.raw, row.error]),
    ]);

  return (
    <div className="space-y-section">
      {summary.problem ? (
        <p className="text-sm text-destructive">
          The import stopped early: {summary.problem} Download the failed rows to see which ones were not imported.
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border px-3 py-3 text-center">
            <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
      {summary.failed.length > 0 ? (
        <Button type="button" variant="outline" onClick={downloadFailed}>
          <Download className="size-4" /> Download failed rows (CSV)
        </Button>
      ) : null}
    </div>
  );
}
