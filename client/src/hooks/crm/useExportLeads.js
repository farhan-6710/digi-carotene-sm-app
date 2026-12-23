import { useMutation } from "@tanstack/react-query";

import { LEAD_COLUMN_IDS } from "@/constants/crm/leadColumns";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { exportLeads } from "@/services/crm/leadFilesService";
import { downloadCsv } from "@/utils/crm/csvUtils";
import { buildLeadExportRows, stageDatesByLead } from "@/utils/crm/leadExportUtils";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { showToast } from "@/utils/shared/showToast";

// Downloads leads as a CSV file with every column and the date they entered each stage: exportMutation.mutate(leads).
// For the menu of the list and the one of the selected leads. Only admins and sales managers may use it
export function useExportLeads() {
  const { role } = usePermissions();
  const labels = useCrmConfig();

  // Fetch the stage dates using the leads API, then make the file here.
  // chosenLeads: the leads at the click, because the list may change meanwhile
  return useMutation({
    mutationFn: (chosenLeads) => exportLeads(chosenLeads.map((lead) => lead.id)),
    onSuccess: (history, chosenLeads) => {
      const stageDates = stageDatesByLead(history);
      const rows = buildLeadExportRows(chosenLeads, LEAD_COLUMN_IDS, labels, stageDates, role === "sales_executive");
      downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, rows);
      showToast("success", `Exported ${countLeads(chosenLeads.length)}.`);
    },
    onError: (error) => showToast("error", error.message),
  });
}
