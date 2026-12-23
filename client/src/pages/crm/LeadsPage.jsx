import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { DeletedLeadsNotice } from "@/components/leads/DeletedLeadsNotice";
import { LeadFormDialog } from "@/components/leads/LeadFormDialog";
import { LeadNumbers } from "@/components/leads/LeadNumbers";
import { LeadsBulkBar } from "@/components/leads/LeadsBulkBar";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsListMenu } from "@/components/leads/LeadsListMenu";
import { LeadsTable } from "@/components/leads/LeadsTable";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useLeadListFilters } from "@/hooks/crm/useLeadListFilters";
import { useMatchingLeads } from "@/hooks/crm/useMatchingLeads";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchCrmPreferences } from "@/services/crm/crmPreferencesService";
import { fetchDeletedLeads, fetchLeads } from "@/services/crm/leadsService";
import { toLeadColumnIds } from "@/utils/crm/leadColumnUtils";

const NO_LEADS = [];

// The list of leads. Admins can also see the deleted ones
export function LeadsPage() {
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
  const matchingLeads = useMatchingLeads(leads, list.filters);

  // Fetch the member's own choice of columns using the CRM preferences API
  const preferencesQuery = useQuery({ queryKey: QUERY_KEYS.CRM_PREFERENCES, queryFn: fetchCrmPreferences });
  const columns = toLeadColumnIds(preferencesQuery.data?.lead_columns);

  // The search with the filters, or what to do with the selected leads
  function renderTools(selection) {
    if (selection.selectedLeads.length > 0) {
      return <LeadsBulkBar selection={selection} matchingCount={matchingLeads.length} showDeleted={showDeleted} />;
    }
    if (showDeleted) return null;
    return (
      <>
        <LeadsFilterBar filters={list.filters} onChange={list.setFilters} onClear={list.clearFilters} />
        <LeadsListMenu
          list={list}
          columns={columns}
          leads={leads}
          matchingLeads={matchingLeads}
          isLoading={leadsQuery.isPending || preferencesQuery.isPending}
        />
      </>
    );
  }

  return (
    <PageLayout
      heading="Leads"
      description="Everyone who may become a client, and what to do next."
      tabs={<LeadsTabs activeId="list" />}
      error={leadsQuery.error?.message}
      onRetry={() => void leadsQuery.refetch()}
      actions={
        showDeleted ? null : (
          <Button type="button" onClick={() => setDialog({ isOpen: true, lead: null })}>
            <Plus aria-hidden="true" />
            Add lead
          </Button>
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
      {leadsQuery.isLoadingError ? null : (
        <>
          {showDeleted ? null : <LeadNumbers leads={leads} list={list} isLoading={leadsQuery.isPending} />}
          <LeadsTable
            matchingLeads={matchingLeads}
            list={list}
            columns={columns}
            isLoading={leadsQuery.isPending || preferencesQuery.isPending}
            showDeleted={showDeleted}
            renderTools={renderTools}
            onAdd={() => setDialog({ isOpen: true, lead: null })}
            onEdit={(lead) => setDialog({ isOpen: true, lead })}
          />
        </>
      )}
    </PageLayout>
  );
}
