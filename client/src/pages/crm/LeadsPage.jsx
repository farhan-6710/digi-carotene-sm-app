import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { DeletedLeadsNotice } from "@/components/leads/DeletedLeadsNotice";
import { ExportLeadsButton } from "@/components/leads/ExportLeadsButton";
import { LeadFormDialog } from "@/components/leads/LeadFormDialog";
import { LeadsBulkBar } from "@/components/leads/LeadsBulkBar";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsListView } from "@/components/leads/LeadsListView";
import { LeadStatusCounts } from "@/components/leads/LeadStatusCounts";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { LeadsTableTools } from "@/components/leads/LeadsTableTools";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLeadListFilters } from "@/hooks/crm/useLeadListFilters";
import { useLeadSelection } from "@/hooks/crm/useLeadSelection";
import { useMatchingLeads } from "@/hooks/crm/useMatchingLeads";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { fetchCrmPreferences } from "@/services/crm/crmPreferencesService";
import { fetchDeletedLeads, fetchLeads } from "@/services/crm/leadsService";
import { toLeadColumnIds } from "@/utils/crm/leadColumnUtils";
import { emptyListMessage } from "@/utils/crm/leadListParams";

const NO_LEADS = [];

// The list of leads. Admins can also see the deleted ones
export function LeadsPage() {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const list = useLeadListFilters();
  const showDeleted = list.showDeleted && canCrm("deleteLeads");
  const [dialog, setDialog] = useState({ isOpen: false, lead: null });

  // Fetch the leads using the leads API, or only the deleted ones
  const leadsQuery = useQuery(
    showDeleted
      ? { queryKey: QUERY_KEYS.DELETED_LEADS, queryFn: fetchDeletedLeads }
      : { queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads },
  );
  const leads = leadsQuery.data ?? NO_LEADS;

  // Fetch the member's own choice of columns using the CRM preferences API
  const preferencesQuery = useQuery({ queryKey: QUERY_KEYS.CRM_PREFERENCES, queryFn: fetchCrmPreferences });
  const savedColumns = preferencesQuery.data?.lead_columns;
  const columns = useMemo(() => toLeadColumnIds(savedColumns), [savedColumns]);

  // Filter in the browser, then show one page. Another filter starts at page 1
  const matchingLeads = useMatchingLeads(leads, list.filters);
  const pagination = useTablePagination({ total: matchingLeads.length, resetKey: JSON.stringify(list.filters) });
  const { start, end } = pagination;
  const pageLeads = useMemo(() => matchingLeads.slice(start, end), [matchingLeads, start, end]);
  const selection = useLeadSelection(matchingLeads, pageLeads);

  return (
    <PageLayout
      heading="Leads"
      description="Every opportunity in one place. Filters stay in the link, so views can be shared."
      tabs={<LeadsTabs activeId="list" />}
      error={leadsQuery.error?.message}
      onRetry={() => void leadsQuery.refetch()}
      actions={
        showDeleted ? null : (
          <>
            <ExportLeadsButton leads={matchingLeads}>Export</ExportLeadsButton>
            <Button type="button" onClick={() => setDialog({ isOpen: true, lead: null })}>
              <Plus aria-hidden="true" />
              Add lead
            </Button>
          </>
        )
      }
      dialog={
        <LeadFormDialog
          lead={dialog.lead}
          open={dialog.isOpen}
          onOpenChange={(isOpen) => setDialog({ ...dialog, isOpen })}
        />
      }
    >
      {showDeleted ? <DeletedLeadsNotice onApplyView={list.applyView} /> : null}
      {showDeleted || leadsQuery.isLoadingError ? null : (
        <LeadStatusCounts
          leads={leads}
          isLoading={leadsQuery.isPending}
          selectedStages={list.filters.stages}
          onStagesChange={(stages) => list.setFilters({ stages })}
        />
      )}
      {showDeleted ? null : (
        <LeadsFilterBar filters={list.filters} onChange={list.setFilters} onClear={list.clearFilters} showSort={false} />
      )}
      {selection.selectedLeads.length > 0 ? (
        <LeadsBulkBar selection={selection} matchingCount={matchingLeads.length} showDeleted={showDeleted} />
      ) : null}

      {leadsQuery.isLoadingError ? null : (
        <LeadsListView
          leads={pageLeads}
          totalCount={matchingLeads.length}
          columns={columns}
          isLoading={leadsQuery.isPending}
          emptyMessage={emptyListMessage(list.filters, showDeleted)}
          selection={selection}
          pagination={pagination}
          canEditLead={(lead) => canCrm("viewAllLeads") || lead.owner_id === teamMemberId}
          onEditLead={(lead) => setDialog({ isOpen: true, lead })}
          showDeleted={showDeleted}
          toolbar={
            showDeleted ? null : <LeadsTableTools list={list} columns={columns} isLoadingColumns={preferencesQuery.isPending} />
          }
        />
      )}
    </PageLayout>
  );
}
