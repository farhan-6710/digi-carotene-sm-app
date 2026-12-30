import { useMutation } from "@tanstack/react-query";

import { LEAD_COLUMN_IDS } from "@/constants/leads/leadColumns";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { exportLeads } from "@/services/leads/leadFilesService";
import { downloadCsv } from "@/utils/leads/csv";
import { buildLeadExportRows, stageDatesByLead } from "@/utils/leads/leadExport";
import { countLeads } from "@/utils/leads/leadFormats";
import { showToast } from "@/utils/shared/showToast";

// Downloads leads as a CSV file with every column and the date they entered each stage: exportMutation.mutate(leads).
// For the menu of the list and the one of the selected leads. Who may not read every lead gets the phone numbers without their middle
export function useExportLeads() {
  const { getScope } = usePermission();
  const labels = useCrmSettings();

  // Fetch the stage dates using the leads API, then make the file here.
  // chosenLeads: the leads at the click, because the list may change meanwhile
  return useMutation({
    mutationFn: (chosenLeads) => exportLeads(chosenLeads.map((lead) => lead.id)),
    onSuccess: (history, chosenLeads) => {
      const stageDates = stageDatesByLead(history);
      const rows = buildLeadExportRows(chosenLeads, LEAD_COLUMN_IDS, labels, stageDates, getScope("leads.read") !== "all");
      downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, rows);
      showToast("success", `Exported ${countLeads(chosenLeads.length)}.`);
    },
    onError: (error) => showToast("error", error.message),
  });
}
