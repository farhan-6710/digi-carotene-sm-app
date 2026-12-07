import { useMemo } from "react";

import {
  LEAD_IMPORT_DUPLICATE_LABELS,
  LEAD_IMPORT_DUPLICATE_MODES,
  LEAD_IMPORT_PREVIEW_HEADERS,
  LEAD_IMPORT_PREVIEW_LIMIT as PREVIEW_LIMIT,
} from "@/features/crm/constants/leadImport";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadImportPreviewStepProps } from "@/features/crm/types/boardImportComponents";
import type { LeadImportDuplicateMode } from "@/features/crm/types/leadImportTypes";
import { cn } from "@/shared/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Per-row validation and the duplicate mode, before anything is written. */
export function LeadImportPreviewStep({ rows, duplicateMode, onDuplicateModeChange }: LeadImportPreviewStepProps) {
  const { picklistLabel } = useCrmConfig();
  const invalid = rows.filter((row) => row.errors.length > 0).length;
  const duplicates = rows.filter((row) => row.errors.length === 0 && row.duplicateOf).length;
  // Problem rows first so they are easy to spot.
  const shown = useMemo(
    () => [...rows].sort((a, b) => b.errors.length - a.errors.length).slice(0, PREVIEW_LIMIT),
    [rows],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span><strong>{rows.length}</strong> rows</span>
        <span className="text-emerald-700 dark:text-emerald-300"><strong>{rows.length - invalid - duplicates}</strong> new</span>
        <span className="text-amber-700 dark:text-amber-300"><strong>{duplicates}</strong> duplicates</span>
        <span className="text-destructive"><strong>{invalid}</strong> with errors (will be skipped)</span>
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Duplicates (same phone, then email):
        <Select value={duplicateMode} onValueChange={(value) => onDuplicateModeChange(value as LeadImportDuplicateMode)}>
          <SelectTrigger className="h-9 w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-[90]">
            {LEAD_IMPORT_DUPLICATE_MODES.map((mode) => (
              <SelectItem key={mode} value={mode}>
                {LEAD_IMPORT_DUPLICATE_LABELS[mode]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <div className="max-h-80 overflow-auto rounded-xl border border-border" onWheel={(event) => event.stopPropagation()}>
        <table className="w-full min-w-[36rem] text-left text-xs">
          <thead className="sticky top-0 bg-muted text-muted-foreground">
            <tr>
              {LEAD_IMPORT_PREVIEW_HEADERS.map((label) => (
                <th key={label} className="px-3 py-2 font-semibold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((row) => (
              <tr key={row.rowNumber}>
                <td className="px-3 py-2 text-muted-foreground">{row.rowNumber}</td>
                <td className="px-3 py-2">{row.columns.name || "—"}</td>
                <td className="px-3 py-2">{row.columns.phone_e164 ?? row.columns.phone ?? "—"}</td>
                <td className="px-3 py-2">{row.columns.email ?? "—"}</td>
                <td className="px-3 py-2">{picklistLabel("source", row.columns.source) || "—"}</td>
                <td className={cn("px-3 py-2", row.errors.length > 0 ? "text-destructive" : row.duplicateOf ? "text-amber-700 dark:text-amber-300" : "text-emerald-700 dark:text-emerald-300")}>
                  {row.errors.length > 0 ? row.errors.join("; ") : row.duplicateOf ? (row.duplicateOf === "file" ? "Repeated in file" : "Duplicate") : "OK"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > PREVIEW_LIMIT ? (
        <p className="text-xs text-muted-foreground">Showing {PREVIEW_LIMIT} of {rows.length} rows (problems first).</p>
      ) : null}
    </div>
  );
}
