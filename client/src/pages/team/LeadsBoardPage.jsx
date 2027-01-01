import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { LeadsBoardNumbers } from "@/components/leads/LeadsBoardNumbers";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { LeadsBoard } from "@/components/leads/LeadsBoard";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { LeadStageChangeDialog } from "@/components/leads/LeadStageChangeDialog";
import { PageLayout } from "@/components/layout/PageLayout";
import { FadeIn } from "@/components/shared/FadeIn";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { Switch } from "@/components/ui/switch";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useLeadBoardMove } from "@/hooks/leads/useLeadBoardMove";
import { useLeadHistoryFilter } from "@/hooks/leads/useLeadHistoryFilter";
import { useLeadListFilters } from "@/hooks/leads/useLeadListFilters";
import { useMatchingLeads } from "@/hooks/leads/useMatchingLeads";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchLeads } from "@/services/leads/leadsService";
import { canLeaveStage } from "@/utils/leads/leadStageRules";

const NO_LEADS = [];

// The leads as cards, one column for each stage
export function LeadsBoardPage() {
  const { can } = usePermission();
  const config = useCrmSettings();
  const list = useLeadListFilters();
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Fetch the leads using the leads API
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const { movedLeads, moveLead, stageDialog } = useLeadBoardMove(leadsQuery.data ?? NO_LEADS);
  const byHistory = useLeadHistoryFilter(movedLeads, list.filters);
  const matchingLeads = useMatchingLeads(byHistory.leads, list.filters);
  const isLoading = leadsQuery.isPending || byHistory.isLoading || config.isLoading;

  return (
    <PageLayout
      heading="Leads"
      description="Every open lead in its stage. Drag a lead to another stage, or use its Move button."
      tabs={<LeadsTabs activeId="board" />}
      error={(leadsQuery.error ?? byHistory.error)?.message ?? config.error}
      onRetry={() => {
        void leadsQuery.refetch();
        byHistory.reload();
        void config.reload();
      }}
      actions={
        <PermissionButton permission="leads.create" variant="primary" type="button" onClick={() => setIsAddOpen(true)}>
          <Plus aria-hidden="true" />
          Add lead
        </PermissionButton>
      }
      dialog={
        <>
          <AnimatePresence>
            {isAddOpen ? <LeadFormSheet key="add" lead={null} onClose={() => setIsAddOpen(false)} /> : null}
            {stageDialog.stage ? <LeadStageChangeDialog key="stage" {...stageDialog} /> : null}
          </AnimatePresence>
        </>
      }
    >
      {leadsQuery.isLoadingError || byHistory.isLoadingError ? null : (
        // On a phone the leads come first, then the numbers
        <div className="flex flex-col gap-6">
          <div className="max-md:order-last">
            <LeadsBoardNumbers leads={matchingLeads} isLoading={isLoading} />
          </div>
          <FadeIn className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full sm:w-auto">
              <LeadsFilterBar filters={list.filters} onChange={list.setFilters} onClear={list.clearFilters} />
            </div>
            <label className="flex items-center gap-3">
              <Switch checked={list.showClosed} onCheckedChange={list.setShowClosed} />
              Show lost and junk
            </label>
          </FadeIn>
          <LeadsBoard
            leads={matchingLeads}
            isLoading={isLoading}
            list={list}
            canMove={(lead) => can("leads.update", lead) && canLeaveStage(lead)}
            onMove={moveLead}
          />
        </div>
      )}
    </PageLayout>
  );
}
