import { Plus } from "lucide-react";

import { BoardSummary } from "@/features/crm/components/BoardSummary";
import { CrmSection } from "@/features/crm/components/CrmSection";
import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadsBoard } from "@/features/crm/components/LeadsBoard";
import { LeadsFilterBar } from "@/features/crm/components/LeadsFilterBar";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import { useLeadBoardMove } from "@/features/crm/hooks/useLeadBoardMove";
import { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import { useLeadsManagement } from "@/features/crm/hooks/useLeadsManagement";
import { Phantom } from "@/shared/components/Phantom";
import { Button } from "@/shared/ui/button";

export function LeadsBoardPage() {
  const page = useLeadsManagement();
  const form = useLeadDialog({ reload: page.query.reload, setError: page.query.setError });
  const board = useLeadBoardMove({ leads: page.query.leads, setLeads: page.query.setLeads });

  return (
    <CrmSection
      error={page.query.error}
      onRetry={() => void page.query.reload()}
      actions={
        <Button type="button" onClick={form.openAddDialog}>
          <Plus aria-hidden="true" />
          Add lead
        </Button>
      }
      dialog={
        <>
          <LeadDialog {...form.dialog} />
          <LeadStageChangeDialog {...board.stageDialog} />
        </>
      }
    >
      {page.query.error ? null : page.query.isLoading && page.query.leads.length === 0 ? (
        <Phantom>
          <BoardSummary leads={[]} />
        </Phantom>
      ) : (
        <BoardSummary leads={page.filtered} />
      )}
      <LeadsFilterBar
        filters={page.filters}
        onChange={page.setFilters}
        onClear={page.clearFilters}
        ownerOptions={page.ownerOptions}
        activeCount={page.activeCount}
        isLoading={page.members.isLoading}
      />
      {page.query.error ? null : (
        <LeadsBoard
          leads={page.filtered}
          isLoading={page.query.isLoading}
          showClosed={page.showClosed}
          onShowClosedChange={page.setShowClosed}
          canDrag={page.canDrag}
          onMove={board.onMove}
        />
      )}
    </CrmSection>
  );
}
