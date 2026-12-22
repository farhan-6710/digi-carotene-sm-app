import { useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { LEAD_COLUMN_IDS } from "@/constants/crm/leadColumns";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { downloadCsv } from "@/utils/crm/csvUtils";
import { buildLeadExportRows, stageDatesByLead } from "@/utils/crm/leadExportUtils";
import { logLeadAudit } from "@/services/crm/leadActionsService";
import { fetchStageDatesForLeads } from "@/services/crm/leadListService";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { showToast } from "@/utils/shared/showToast";

/** CSV export of the given leads (spec E5-S5). Admin / Sales Manager only; logged in the audit log. */
export function useLeadExport() {
  const { teamMemberId } = useAuth();
  const { role, canCrm } = usePermissions();
  const { stages, stageLabel, picklistLabel } = useCrmConfig();
  const [isExporting, setIsExporting] = useState(false);

  const exportLeads = async (leads) => {
    if (!canCrm("importExportLeads") || !teamMemberId || leads.length === 0) return;
    setIsExporting(true);
    try {
      const history = await fetchStageDatesForLeads(leads.map((lead) => lead.id));
      const rows = buildLeadExportRows(
        leads,
        LEAD_COLUMN_IDS,
        { stages, stageLabel, picklistLabel },
        stageDatesByLead(history),
        role === "sales_executive",
      );
      downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, rows);
      await logLeadAudit("lead_export", teamMemberId, "export", `${leads.length} leads`);
      showToast("success", `Exported ${leads.length} lead${leads.length === 1 ? "" : "s"}.`);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  return { exportLeads, isExporting, canExport: canCrm("importExportLeads") };
}
