import { useState } from "react";
import { Download, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEAD_IMPORT_ACCEPT } from "@/constants/crm/leadImport";
import { readLeadImportFile } from "@/utils/crm/leadImportFileUtils";
import { downloadLeadImportTemplate } from "@/utils/crm/leadImportUtils";

// The first step of the import: pick the file. It is read here in the browser
export function LeadImportFileStep({ onRead }) {
  const [problem, setProblem] = useState(null);

  async function readFile(file) {
    setProblem(null);
    try {
      onRead({ name: file.name, ...(await readLeadImportFile(file)) });
    } catch (error) {
      setProblem(error.message);
    }
  }

  return (
    <>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center text-muted-foreground focus-within:border-primary hover:border-primary">
        <Upload className="size-6" aria-hidden="true" />
        <span className="font-medium text-foreground">Choose a file</span>
        <span>.csv or .xlsx</span>
        <input
          type="file"
          accept={LEAD_IMPORT_ACCEPT}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void readFile(file);
            event.target.value = "";
          }}
        />
      </label>
      {problem ? <p role="alert" className="text-destructive">{problem}</p> : null}
      <Button type="button" variant="ghost" onClick={downloadLeadImportTemplate}>
        <Download aria-hidden="true" /> Download an empty file to fill in
      </Button>
    </>
  );
}
