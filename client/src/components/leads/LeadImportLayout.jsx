import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LEAD_IMPORT_MAX_ROWS } from "@/constants/leads/leadImport";

// The sheet around every step of the import. step: its name. fileName: the picked file, not there in the first step.
// button: what the step ends with. Without onBack there is no "Back", and without onClose the sheet can't be closed
export function LeadImportLayout({ step, fileName, button, onBack, onClose, children }) {
  return (
    <Sheet open onOpenChange={() => onClose?.()}>
      <SheetContent className="data-[side=right]:sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Import leads</SheetTitle>
          <SheetDescription>
            {fileName ?? `CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows. Meta Lead Ads exports are matched automatically.`}
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
        {/* The key makes new buttons for each step. Else "Preview" turns into "Import" under a key that is still held down */}
        <SheetFooter key={step}>
          {onBack ? <Button variant="outline" onClick={onBack}>Back</Button> : null}
          {button}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
