import { Loader2, Upload } from "lucide-react";

import { LeadImportMappingStep } from "@/features/crm/components/LeadImportMappingStep";
import { LeadImportPreviewStep } from "@/features/crm/components/LeadImportPreviewStep";
import { LeadImportSummaryStep } from "@/features/crm/components/LeadImportSummaryStep";
import { LEAD_IMPORT_ACCEPT, LEAD_IMPORT_MAX_ROWS } from "@/features/crm/constants/leadImport";
import { useLeadImport } from "@/features/crm/hooks/useLeadImport";
import type { LeadImportDialogProps } from "@/features/crm/types/boardImportComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function LeadImportDialog({ open, onOpenChange, existingLeads, onImported }: LeadImportDialogProps) {
  const flow = useLeadImport(existingLeads, onImported);
  const busy = flow.step === "importing";
  const close = (next: boolean) => {
    if (busy) return;
    if (!next) flow.reset();
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Import leads</DialogTitle>
          <DialogDescription>
            {flow.fileName && flow.step !== "upload"
              ? flow.fileName
              : `CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows. Meta Lead Ads exports are matched automatically.`}
          </DialogDescription>
        </DialogHeader>

        {flow.step === "upload" ? (
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground hover:border-primary">
            <Upload className="size-6" aria-hidden="true" />
            <span className="font-medium text-foreground">Choose a file</span>
            <span>.csv or .xlsx</span>
            <input
              type="file"
              accept={LEAD_IMPORT_ACCEPT}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void flow.pickFile(file);
                event.target.value = "";
              }}
            />
          </label>
        ) : null}
        {flow.error ? <p className="text-sm text-destructive">{flow.error}</p> : null}

        {flow.step === "map" && flow.mapping ? (
          <LeadImportMappingStep headers={flow.headers} mapping={flow.mapping} onChange={flow.setField} />
        ) : null}
        {flow.step === "preview" ? (
          <LeadImportPreviewStep rows={flow.rows} duplicateMode={flow.mode} onDuplicateModeChange={flow.setMode} />
        ) : null}
        {busy ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Importing… {flow.progress} of {flow.rows.length} rows processed
          </p>
        ) : null}
        {flow.step === "summary" && flow.summary ? (
          <LeadImportSummaryStep summary={flow.summary} onDownloadFailed={() => void flow.downloadFailed()} />
        ) : null}

        <DialogFooter className="gap-2">
          {flow.step === "map" ? (
            <>
              <Button variant="outline" onClick={flow.reset}>Back</Button>
              <Button disabled={!flow.canContinue} onClick={() => flow.setStep("preview")}>Preview</Button>
            </>
          ) : null}
          {flow.step === "preview" ? (
            <>
              <Button variant="outline" onClick={() => flow.setStep("map")}>Back</Button>
              <Button disabled={flow.rows.every((row) => row.errors.length > 0)} onClick={() => void flow.start()}>
                Import
              </Button>
            </>
          ) : null}
          {flow.step === "summary" ? <Button onClick={() => close(false)}>Done</Button> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
