import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Upload } from "lucide-react";

import { LeadImportSheet } from "@/components/leads/LeadImportSheet";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { LEAD_IMPORT_MAX_ROWS } from "@/constants/crm/leadImport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeads } from "@/services/crm/leadsService";
import { downloadLeadImportTemplate } from "@/utils/crm/leadImportUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";

const NO_LEADS = [];

// Imports leads from a file, with a template to fill in
export function ImportSettingsCard() {
  const [open, setOpen] = useState(false);

  // Fetch the leads using the leads API, to find the duplicates in the file
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });

  return (
    <CrmSettingsCard
      title="Import leads"
      description={`CSV or XLSX, up to ${LEAD_IMPORT_MAX_ROWS} rows, first row = column names. Source, industry and service values match the labels in these settings. Nothing is imported until you confirm.`}
    >
      {leadsQuery.isError ? (
        <ErrorBanner message={leadsQuery.error.message} onRetry={() => void leadsQuery.refetch()} />
      ) : null}
      <div className="flex flex-wrap gap-2">
        {/* Duplicate detection needs the current leads, so wait for them. */}
        <Button type="button" disabled={leadsQuery.isFetching || leadsQuery.isError} onClick={() => setOpen(true)}>
          <Upload className="size-4" aria-hidden="true" />
          Choose file
        </Button>
        <Button type="button" variant="outline" onClick={downloadLeadImportTemplate}>
          <Download className="size-4" aria-hidden="true" />
          Download template
        </Button>
      </div>
      {open ? <LeadImportSheet existingLeads={leadsQuery.data ?? NO_LEADS} onClose={() => setOpen(false)} /> : null}
    </CrmSettingsCard>
  );
}
