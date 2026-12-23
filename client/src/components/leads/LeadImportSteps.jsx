import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadImportFileStep } from "@/components/leads/LeadImportFileStep";
import { LeadImportMappingStep } from "@/components/leads/LeadImportMappingStep";
import { LeadImportPreviewStep } from "@/components/leads/LeadImportPreviewStep";
import { LeadImportSummaryStep } from "@/components/leads/LeadImportSummaryStep";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IMPORT_LEADS, LEAD_IMPORT_MAX_ROWS } from "@/constants/crm/leadImport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { saveImportLog } from "@/services/crm/leadFilesService";
import { importInGroups } from "@/utils/crm/importInGroups";
import { autoMapHeaders, buildImportRows, buildPicklistLookup } from "@/utils/crm/leadImportUtils";
import { showToast } from "@/utils/shared/showToast";

const NO_ROWS = [];

// The steps inside LeadImportDialog: file, columns, preview, import, summary
export function LeadImportSteps({ existingLeads, onClose }) {
  const queryClient = useQueryClient();
  const { picklists } = useCrmConfig();
  const [step, setStep] = useState("file");
  const [file, setFile] = useState(null); // { name, headers, rows }
  const [mapping, setMapping] = useState(null); // which column fills which field
  const [mode, setMode] = useState("skip");
  const [progress, setProgress] = useState(0);

  const rows = useMemo(
    () => (file ? buildImportRows(file.rows, mapping, buildPicklistLookup(picklists), existingLeads) : NO_ROWS),
    [file, mapping, picklists, existingLeads],
  );
  const canPreview = mapping?.name != null && (mapping.phone !== null || mapping.email !== null);

  // Write the import in the audit log. The leads are saved by now, so a failure only shows a message
  const logMutation = useMutation({
    mutationFn: saveImportLog,
    onError: (error) => showToast("error", `The import is not in the audit log. ${error.message}`),
  });

  // Import the rows using the leads API, in groups
  const importMutation = useMutation({
    mutationKey: IMPORT_LEADS,
    mutationFn: () => importInGroups(rows, mode, setProgress),
    onSuccess: ({ created, updated, skipped, failed, problem }) => {
      setStep("summary");
      logMutation.mutate({ file_name: file.name, created, updated, skipped, failed: failed.length });
      showToast(
        failed.length > 0 ? "info" : "success",
        `Import ${problem ? "stopped early" : "finished"} — ${created} created, ${updated} updated, ${skipped} skipped, ${failed.length} failed.`,
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
    },
    onError: (error) => {
      setStep("preview");
      showToast("error", error.message);
    },
  });

  function openFile(readFile) {
    setFile(readFile);
    setMapping(autoMapHeaders(readFile.headers));
    setStep("map");
  }

  function startImport() {
    setStep("importing");
    importMutation.mutate();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Import leads</DialogTitle>
        <DialogDescription>
          {step === "file"
            ? `CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows. Meta Lead Ads exports are matched automatically.`
            : file.name}
        </DialogDescription>
      </DialogHeader>

      {step === "file" ? <LeadImportFileStep onRead={openFile} /> : null}
      {step === "map" ? (
        <LeadImportMappingStep
          headers={file.headers}
          mapping={mapping}
          onChange={(field, index) => setMapping({ ...mapping, [field]: index })}
        />
      ) : null}
      {step === "preview" ? <LeadImportPreviewStep rows={rows} duplicateMode={mode} onDuplicateModeChange={setMode} /> : null}
      {step === "importing" ? (
        <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
          <LoadingSpinner size="sm" className="text-current" /> Importing… {progress} of {rows.length} rows processed
        </p>
      ) : null}
      {step === "summary" ? <LeadImportSummaryStep summary={importMutation.data} headers={file.headers} /> : null}

      <DialogFooter className="gap-2">
        {step === "map" ? (
          <>
            <Button variant="outline" onClick={() => setStep("file")}>Back</Button>
            <Button disabled={!canPreview} onClick={() => setStep("preview")}>Preview</Button>
          </>
        ) : null}
        {step === "preview" ? (
          <>
            <Button variant="outline" onClick={() => setStep("map")}>Back</Button>
            <Button disabled={rows.every((row) => row.errors.length > 0)} onClick={startImport}>Import</Button>
          </>
        ) : null}
        {step === "summary" ? <Button onClick={onClose}>Done</Button> : null}
      </DialogFooter>
    </>
  );
}
