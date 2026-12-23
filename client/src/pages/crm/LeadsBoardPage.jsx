import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { BoardSummary } from "@/components/leads/BoardSummary";
import { LeadFormDialog } from "@/components/leads/LeadFormDialog";
import { LeadsBoard } from "@/components/leads/LeadsBoard";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { LeadStageChangeDialog } from "@/components/leads/LeadStageChangeDialog";
import { PageLayout } from "@/components/layout/PageLayout";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLeadBoardMove } from "@/hooks/crm/useLeadBoardMove";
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
  const matchingLeads = useMatchingLeads(movedLeads, list.filters);

  const canEditLead = (lead) => canCrm("viewAllLeads") || lead.owner_id === teamMemberId;
  const summary = <BoardSummary leads={matchingLeads} />;

  return (
    <PageLayout
      heading="Leads"
      description="Drag a lead to move it to the next stage."
      tabs={<LeadsTabs activeId="board" />}
      error={leadsQuery.error?.message}
      onRetry={() => void leadsQuery.refetch()}
      actions={
        <Button type="button" onClick={() => setIsAddOpen(true)}>
          <Plus aria-hidden="true" />
          Add lead
        </Button>
      }
      dialog={
        <>
          <LeadFormDialog lead={null} open={isAddOpen} onOpenChange={setIsAddOpen} />
          <LeadStageChangeDialog {...stageDialog} />
        </>
      }
    >
      {leadsQuery.isPending ? <LoadingSkeleton>{summary}</LoadingSkeleton> : null}
      {leadsQuery.data ? summary : null}
      <LeadsFilterBar filters={list.filters} onChange={list.setFilters} onClear={list.clearFilters} />
      {leadsQuery.isLoadingError ? null : (
        <LeadsBoard
          leads={matchingLeads}
          isLoading={leadsQuery.isPending}
          showClosed={list.showClosed}
          onShowClosedChange={list.setShowClosed}
          canDrag={(lead) => canEditLead(lead) && canLeaveStage(lead)}
          onMove={moveLead}
        />
      )}
    </PageLayout>
  );
}
