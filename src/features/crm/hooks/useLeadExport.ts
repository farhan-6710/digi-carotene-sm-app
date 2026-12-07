import { useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { Lead } from "@/features/crm/types/types";
import type { LeadColumnId } from "@/features/crm/types/leadListTypes";
import { downloadCsv } from "@/features/crm/utils/csvUtils";
import { buildLeadExportRows, stageDatesByLead } from "@/features/crm/utils/leadExportUtils";
import { logLeadAudit } from "@/services/crm/leadActionsService";
import { fetchStageDatesForLeads } from "@/services/crm/leadListService";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { showToast } from "@/shared/utils/showToast";

/** CSV export of the given leads (spec E5-S5). Admin / Sales Manager only; logged in the audit log. */
export function useLeadExport() {
  const { teamMemberId } = useAuth();
  const { role, canCrm } = usePermissions();
  const { stages, stageLabel, picklistLabel } = useCrmConfig();
  const [isExporting, setIsExporting] = useState(false);

  const exportLeads = async (leads: Lead[], columns: LeadColumnId[]) => {
    if (!canCrm("importExportLeads") || !teamMemberId || leads.length === 0) return;
    setIsExporting(true);
    try {
      const history = await fetchStageDatesForLeads(leads.map((lead) => lead.id));
      const rows = buildLeadExportRows(
        leads,
        columns,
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
