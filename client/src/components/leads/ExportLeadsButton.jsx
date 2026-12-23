import { useMutation } from "@tanstack/react-query";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEAD_COLUMN_IDS } from "@/constants/crm/leadColumns";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { exportLeads } from "@/services/crm/leadFilesService";
import { downloadCsv } from "@/utils/crm/csvUtils";
import { buildLeadExportRows, stageDatesByLead } from "@/utils/crm/leadExportUtils";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { showToast } from "@/utils/shared/showToast";

// Downloads these leads as a CSV file with every column and the date they entered each stage.
// Only admins and sales managers see it
export function ExportLeadsButton({ leads, size, children }) {
  const { role, canCrm } = usePermissions();
  const labels = useCrmConfig();

  // Fetch the stage dates using the leads API, then make the file here.
  // chosenLeads: the leads at the click, because the list may change meanwhile
  const exportMutation = useMutation({
    mutationFn: (chosenLeads) => exportLeads(chosenLeads.map((lead) => lead.id)),
    onSuccess: (history, chosenLeads) => {
      const stageDates = stageDatesByLead(history);
      const rows = buildLeadExportRows(chosenLeads, LEAD_COLUMN_IDS, labels, stageDates, role === "sales_executive");
      downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, rows);
      showToast("success", `Exported ${countLeads(chosenLeads.length)}.`);
    },
    onError: (error) => showToast("error", error.message),
  });

  if (!canCrm("importExportLeads")) return null;

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      disabled={exportMutation.isPending || leads.length === 0}
      onClick={() => exportMutation.mutate(leads)}
    >
      <Download aria-hidden="true" />
      {children}
    </Button>
  );
}
