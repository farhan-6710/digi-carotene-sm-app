import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Download, Upload } from "lucide-react";

import { LeadImportSheet } from "@/components/leads/LeadImportSheet";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { LEAD_IMPORT_MAX_ROWS } from "@/constants/leads/leadImport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeads } from "@/services/leads/leadsService";
import { downloadLeadImportTemplate } from "@/utils/leads/leadImportFile";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";

const NO_LEADS = [];

// Imports leads from a file, with a template to fill in
export function ImportSettingsCard() {
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Fetch the leads using the leads API, to find the duplicates in the file
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });

  return (
    <SettingsCard
      title="Import leads"
      description={`A CSV or Excel file with up to ${LEAD_IMPORT_MAX_ROWS} leads and the column names in the first row. Nothing is imported until you confirm.`}
    >
      {leadsQuery.isError ? (
        <ErrorBanner message={leadsQuery.error.message} onRetry={() => void leadsQuery.refetch()} />
      ) : null}
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        {/* Duplicate detection needs the current leads, so wait for them. */}
        <Button type="button" variant="accent" disabled={leadsQuery.isFetching || leadsQuery.isError} onClick={() => setIsImportOpen(true)}>
          <Upload aria-hidden="true" />
          Choose file
        </Button>
        <Button type="button" variant="outline" onClick={downloadLeadImportTemplate}>
          <Download aria-hidden="true" />
          Download template
        </Button>
      </div>
      <AnimatePresence>
        {isImportOpen ? <LeadImportSheet existingLeads={leadsQuery.data ?? NO_LEADS} onClose={() => setIsImportOpen(false)} /> : null}
      </AnimatePresence>
    </SettingsCard>
  );
}
