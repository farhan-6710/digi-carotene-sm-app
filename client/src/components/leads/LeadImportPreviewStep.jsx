import { useMemo } from "react";

import { EmptyCell } from "@/components/shared/EmptyCell";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  LEAD_IMPORT_DUPLICATE_LABELS,
  LEAD_IMPORT_DUPLICATE_MODES,
  LEAD_IMPORT_PREVIEW_HEADERS,
} from "@/constants/leads/leadImport";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TABLE_HEADER_CLASS } from "@/constants/shared/tableHeader";

// What happens to a row: what is wrong with it, that it is a duplicate, or that it is new
function resultText(row) {
  if (row.errors.length > 0) return row.errors.join("; ");
  if (row.duplicateOf === "file") return "Twice in the file";
  return row.duplicateOf ? "Already here" : "New";
}

// Per-row validation and the duplicate mode, before anything is written
export function LeadImportPreviewStep({ rows, duplicateMode, onDuplicateModeChange }) {
  const { picklistLabel } = useCrmSettings();
  const invalid = rows.filter((row) => row.errors.length > 0).length;
  const duplicates = rows.filter((row) => row.errors.length === 0 && row.duplicateOf).length;
  // Problem rows first so they are easy to spot.
  const sorted = useMemo(() => [...rows].sort((a, b) => b.errors.length - a.errors.length), [rows]);
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: sorted.length });

  return (
    <div className="space-y-section">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span><strong>{rows.length}</strong> rows</span>
        <span><strong>{rows.length - invalid - duplicates}</strong> new</span>
        <span><strong>{duplicates}</strong> already here</span>
        <span className="text-destructive"><strong>{invalid}</strong> with errors (will be skipped)</span>
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Duplicate leads
        <Select value={duplicateMode} onValueChange={onDuplicateModeChange}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_IMPORT_DUPLICATE_MODES.map((mode) => (
              <SelectItem key={mode} value={mode}>
                {LEAD_IMPORT_DUPLICATE_LABELS[mode]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs">Already here, with the same phone or email.</span>
      </label>

      {/* The key starts every page at its first row */}
      <div key={page} className="max-h-80 overflow-auto rounded-xl border" onWheel={(event) => event.stopPropagation()}>
        <table className="w-full min-w-[36rem] text-left">
          {/* The card colour below the tint hides the rows that scroll under it */}
          <thead className="sticky top-0 bg-card">
            <tr className={TABLE_HEADER_CLASS}>
              {LEAD_IMPORT_PREVIEW_HEADERS.map((label) => (
                <th key={label} className="px-3 py-2">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {sorted.slice(start, end).map((row) => (
              <tr key={row.rowNumber} className="transition-colors hover:bg-accent/50">
                <td className="px-3 py-2 text-muted-foreground">{row.rowNumber}</td>
                <td className="px-3 py-2 font-semibold">{row.columns.name || <EmptyCell />}</td>
                <td className={cn("px-3 py-2", row.errors.length > 0 ? "text-destructive" : "text-muted-foreground")}>
                  {resultText(row)}
                </td>
                <td className="px-3 py-2">{row.columns.phone_e164 ?? row.columns.phone ?? <EmptyCell />}</td>
                <td className="px-3 py-2">{row.columns.email ?? <EmptyCell />}</td>
                <td className="px-3 py-2">{picklistLabel("source", row.columns.source) || <EmptyCell />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={sorted.length} />
    </div>
  );
}
