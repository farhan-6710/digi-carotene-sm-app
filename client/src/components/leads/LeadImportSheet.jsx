import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadImportFileStep } from "@/components/leads/LeadImportFileStep";
import { LeadImportLayout } from "@/components/leads/LeadImportLayout";
import { LeadImportMappingStep } from "@/components/leads/LeadImportMappingStep";
import { LeadImportPreviewStep } from "@/components/leads/LeadImportPreviewStep";
import { LeadImportProgressStep } from "@/components/leads/LeadImportProgressStep";
import { LeadImportSummaryStep } from "@/components/leads/LeadImportSummaryStep";
import { Button } from "@/components/ui/button";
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

  function openFile(readFile) {
    setFile(readFile);
    setMapping(autoMapHeaders(readFile.headers));
    setOpenStep("map");
  }

  if (importMutation.isPending) {
    return (
      <LeadImportLayout step="importing" fileName={file.name}>
        <LeadImportProgressStep done={progress} total={rows.length} />
      </LeadImportLayout>
    );
  }

  if (importMutation.isSuccess) {
    return (
      <LeadImportLayout step="summary" fileName={file.name} button={<Button onClick={onClose}>Done</Button>} onClose={onClose}>
        <LeadImportSummaryStep summary={importMutation.data} headers={file.headers} />
      </LeadImportLayout>
    );
  }

  if (openStep === "preview") {
    const hasNoValidRow = rows.every((row) => row.errors.length > 0);
    return (
      <LeadImportLayout
        step="preview"
        fileName={file.name}
        button={<Button disabled={hasNoValidRow} onClick={() => importMutation.mutate()}>Import</Button>}
        onBack={() => setOpenStep("map")}
        onClose={onClose}
      >
        <LeadImportPreviewStep rows={rows} duplicateMode={mode} onDuplicateModeChange={setMode} />
      </LeadImportLayout>
    );
  }

  if (openStep === "map") {
    const canPreview = mapping.name !== null && (mapping.phone !== null || mapping.email !== null);
    return (
      <LeadImportLayout
        step="map"
        fileName={file.name}
        button={<Button disabled={!canPreview} onClick={() => setOpenStep("preview")}>Preview</Button>}
        onBack={() => setOpenStep("file")}
        onClose={onClose}
      >
        <LeadImportMappingStep headers={file.headers} mapping={mapping} onChange={setMapping} />
      </LeadImportLayout>
    );
  }

  return (
    <LeadImportLayout step="file" button={<Button variant="outline" onClick={onClose}>Cancel</Button>} onClose={onClose}>
      <LeadImportFileStep onRead={openFile} />
    </LeadImportLayout>
  );
}
