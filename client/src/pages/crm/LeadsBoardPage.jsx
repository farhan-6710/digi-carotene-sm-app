import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { BoardSummary } from "@/components/leads/BoardSummary";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { LeadsBoard } from "@/components/leads/LeadsBoard";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { LeadStageChangeDialog } from "@/components/leads/LeadStageChangeDialog";
import { PageLayout } from "@/components/layout/PageLayout";
import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLeadBoardMove } from "@/hooks/crm/useLeadBoardMove";
import { useLeadHistoryFilter } from "@/hooks/crm/useLeadHistoryFilter";
import { useLeadListFilters } from "@/hooks/crm/useLeadListFilters";
import { useMatchingLeads } from "@/hooks/crm/useMatchingLeads";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchLeads } from "@/services/crm/leadsService";
import { canLeaveStage } from "@/utils/crm/leadStageUtils";

const NO_LEADS = [];

// The leads as cards, one column for each stage
export function LeadsBoardPage() {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const list = useLeadListFilters();
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Fetch the leads using the leads API
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const { movedLeads, moveLead, stageDialog } = useLeadBoardMove(leadsQuery.data ?? NO_LEADS);
  const byHistory = useLeadHistoryFilter(movedLeads, list.filters);
  const matchingLeads = useMatchingLeads(byHistory.leads, list.filters);
  const isLoading = leadsQuery.isPending || byHistory.isLoading;

  const canEditLead = (lead) => canCrm("viewAllLeads") || lead.owner_id === teamMemberId;

  return (
    <PageLayout
      heading="Leads"
      description="Every open lead in its stage. Drag a lead to another stage, or use its Move button."
      tabs={<LeadsTabs activeId="board" />}
      error={(leadsQuery.error ?? byHistory.error)?.message}
      onRetry={() => {
        void leadsQuery.refetch();
        byHistory.reload();
      }}
      actions={
        <Button variant="accent" type="button" onClick={() => setIsAddOpen(true)}>
          <Plus aria-hidden="true" />
          Add lead
        </Button>
      }
      dialog={
        <>
          <AnimatePresence>
            {isAddOpen ? <LeadFormSheet lead={null} onClose={() => setIsAddOpen(false)} /> : null}
          </AnimatePresence>
          <LeadStageChangeDialog {...stageDialog} />
        </>
      }
    >
      {leadsQuery.isLoadingError || byHistory.isLoadingError ? null : (
        // On a phone the leads come first, then the numbers
        <div className="flex flex-col gap-6">
          <div className="max-md:order-last">
            <BoardSummary leads={matchingLeads} isLoading={isLoading} />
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
            canMove={(lead) => canEditLead(lead) && canLeaveStage(lead)}
            onMove={moveLead}
          />
        </div>
      )}
    </PageLayout>
  );
}
