import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { runLeadImport } from "@/features/crm/utils/leadImportRunner";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead } from "@/features/crm/types/types";
import type { LeadImportDuplicateMode, LeadImportField, LeadImportMapping, LeadImportSummary } from "@/features/crm/types/leadImportTypes";
import type { LeadImportStep } from "@/features/crm/types/leadFlowTypes";
import { downloadCsv } from "@/features/crm/utils/csvUtils";
import { readLeadImportFile, type LeadImportFile } from "@/features/crm/utils/leadImportFileUtils";
import {
  autoMapHeaders,
  buildImportRows,
  buildPicklistLookup,
} from "@/features/crm/utils/leadImportUtils";
import { logLeadAudit } from "@/services/crm/leadActionsService";
import { showToast } from "@/shared/utils/showToast";

/** Upload → map columns → preview → import → summary (spec E5-S4). */
export function useLeadImport(existingLeads: Lead[], onImported: () => void | Promise<void>) {
  const { teamMemberId } = useAuth();
  const { picklists } = useCrmConfig();
  const [step, setStep] = useState<LeadImportStep>("upload");
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState<LeadImportFile | null>(null);
  const [mapping, setMapping] = useState<LeadImportMapping | null>(null);
  const [mode, setMode] = useState<LeadImportDuplicateMode>("skip");
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState<LeadImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      file && mapping
        ? buildImportRows(file.rows, mapping, buildPicklistLookup(picklists), existingLeads)
        : [],
    [file, mapping, picklists, existingLeads],
  );

  const reset = () => {
    setStep("upload");
    setFile(null);
    setMapping(null);
    setSummary(null);
    setError(null);
    setProgress(0);
    setMode("skip");
  };

  const pickFile = async (picked: File) => {
    setError(null);
    try {
      const parsed = await readLeadImportFile(picked);
      setFileName(picked.name);
      setFile(parsed);
      setMapping(autoMapHeaders(parsed.headers));
      setStep("map");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that file.");
    }
  };

  const start = async () => {
    setStep("importing");
    setProgress(0);
    try {
      const result = await runLeadImport(rows, mode, setProgress);
      setSummary(result);
      setStep("summary");
      const text = `${fileName}: ${result.created} created, ${result.updated} updated, ${result.skipped} skipped, ${result.failed.length} failed`;
      if (teamMemberId) await logLeadAudit("lead_import", teamMemberId, "import", text);
      showToast(result.failed.length > 0 ? "info" : "success", `Import finished — ${text.split(": ")[1]}.`);
      await onImported();
    } catch (err) {
      setStep("preview");
      showToast("error", err instanceof Error ? err.message : "Import failed.");
    }
  };

  return {
    step,
    setStep,
    fileName,
    headers: file?.headers ?? [],
    mapping,
    setField: (field: LeadImportField, index: number | null) =>
      setMapping((current) => (current ? { ...current, [field]: index } : current)),
    canContinue: mapping !== null && mapping.name !== null && (mapping.phone !== null || mapping.email !== null),
    rows,
    mode,
    setMode,
    progress,
    summary,
    error,
    pickFile,
    start,
    reset,
    downloadFailed: () =>
      summary &&
      downloadCsv("import-failed-rows.csv", [
        [...(file?.headers ?? []), "Error"],
        ...summary.failed.map((row) => [...row.raw, row.error]),
      ]),
  };
}
