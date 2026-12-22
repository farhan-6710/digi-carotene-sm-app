import { Download, Upload } from "lucide-react";
import { useState } from "react";

import { LeadImportDialog } from "@/features/crm/components/LeadImportDialog";
import { CrmSettingsCard } from "@/features/crm/components/settings/CrmSettingsCard";
import { LEAD_IMPORT_MAX_ROWS } from "@/features/crm/constants/leadImport";
import { useLeadsQuery } from "@/features/crm/hooks/useLeadsQuery";
import { downloadLeadImportTemplate } from "@/features/crm/utils/leadImportTemplateUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { Button } from "@/shared/ui/button";

export function ImportSettingsCard() {
  const query = useLeadsQuery(false);
  const [open, setOpen] = useState(false);

  return (
    <CrmSettingsCard
      title="Import leads"
      description={`CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows, first row = column names. Source, industry and service values match the labels in these settings. Nothing is imported until you confirm.`}
    >
      {query.error ? <ErrorBanner message={query.error} onRetry={() => void query.reload()} /> : null}
      <div className="flex flex-wrap gap-2">
        {/* Duplicate detection needs the current leads, so wait for them. */}
        <Button type="button" disabled={query.isLoading || query.error !== null} onClick={() => setOpen(true)}>
          <Upload className="size-4" aria-hidden="true" />
          Choose file
        </Button>
        <Button type="button" variant="outline" onClick={downloadLeadImportTemplate}>
          <Download className="size-4" aria-hidden="true" />
          Download template
        </Button>
      </div>
      <LeadImportDialog open={open} onOpenChange={setOpen} existingLeads={query.leads} onImported={query.reload} />
    </CrmSettingsCard>
  );
}
