import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadImportFileStep } from "@/components/leads/LeadImportFileStep";
import { LeadImportMappingStep } from "@/components/leads/LeadImportMappingStep";
import { LeadImportPreviewStep } from "@/components/leads/LeadImportPreviewStep";
import { LeadImportSummaryStep } from "@/components/leads/LeadImportSummaryStep";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LEAD_IMPORT_MAX_ROWS } from "@/constants/leads/leadImport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { saveImportLog } from "@/services/leads/leadFilesService";
import { importInGroups } from "@/utils/leads/importInGroups";
import { autoMapHeaders } from "@/utils/leads/leadImportFile";
import { buildImportRows, buildPicklistLookup } from "@/utils/leads/leadImportRows";
import { showToast } from "@/utils/shared/showToast";

const NO_ROWS = [];

// Imports leads from a file: pick it, check the columns, look at the rows, import. It can't be closed while it runs.
// Show it only while it is open, so it starts again each time
export function LeadImportSheet({ existingLeads, onClose }) {
  const queryClient = useQueryClient();
  const { picklists } = useCrmSettings();
  const [openStep, setOpenStep] = useState("file"); // file, map or preview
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
    mutationFn: () => importInGroups(rows, mode, setProgress),
    onSuccess: ({ created, updated, skipped, failed, problem }) => {
      logMutation.mutate({ file_name: file.name, created, updated, skipped, failed: failed.length });
      showToast(
        failed.length > 0 ? "info" : "success",
        `Import ${problem ? "stopped early" : "finished"} — ${created} created, ${updated} updated, ${skipped} skipped, ${failed.length} failed.`,
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
    },
    onError: (error) => showToast("error", error.message),
  });
  const isImporting = importMutation.isPending;
  const step = isImporting ? "importing" : importMutation.isSuccess ? "summary" : openStep;

  function openFile(readFile) {
    setFile(readFile);
    setMapping(autoMapHeaders(readFile.headers));
    setOpenStep("map");
  }

  return (
    <Sheet open onOpenChange={() => !isImporting && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Import leads</SheetTitle>
          <SheetDescription>
            {step === "file"
              ? `CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows. Meta Lead Ads exports are matched automatically.`
              : file.name}
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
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
            <p className="flex items-center gap-2 text-muted-foreground">
              <LoadingSpinner size="sm" className="text-current" /> Importing… {progress} of {rows.length} rows are done. Keep this page open.
            </p>
          ) : null}
          {step === "summary" ? <LeadImportSummaryStep summary={importMutation.data} headers={file.headers} /> : null}
        </div>
        <SheetFooter>
          {step === "file" ? <Button variant="outline" onClick={onClose}>Cancel</Button> : null}
          {step === "map" ? (
            <>
              <Button variant="outline" onClick={() => setOpenStep("file")}>Back</Button>
              <Button disabled={!canPreview} onClick={() => setOpenStep("preview")}>Preview</Button>
            </>
          ) : null}
          {step === "preview" ? (
            <>
              <Button variant="outline" onClick={() => setOpenStep("map")}>Back</Button>
              <Button disabled={rows.every((row) => row.errors.length > 0)} onClick={() => importMutation.mutate()}>Import</Button>
            </>
          ) : null}
          {step === "summary" ? <Button onClick={onClose}>Done</Button> : null}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
