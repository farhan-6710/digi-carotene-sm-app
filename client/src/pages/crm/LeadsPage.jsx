import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { DeletedLeadsNotice } from "@/components/leads/DeletedLeadsNotice";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { LeadNumbers } from "@/components/leads/LeadNumbers";
import { LeadsBulkBar } from "@/components/leads/LeadsBulkBar";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsListMenu } from "@/components/leads/LeadsListMenu";
import { LeadsTable } from "@/components/leads/LeadsTable";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useLeadHistoryFilter } from "@/hooks/crm/useLeadHistoryFilter";
import { useLeadListFilters } from "@/hooks/crm/useLeadListFilters";
import { useMatchingLeads } from "@/hooks/crm/useMatchingLeads";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchCrmPreferences } from "@/services/crm/crmPreferencesService";
import { fetchDeletedLeads, fetchLeads } from "@/services/crm/leadsService";
import { toLeadColumnIds } from "@/utils/crm/leadColumnUtils";

const NO_LEADS = [];

// The list of leads. Who may delete leads can also see the deleted ones
export function LeadsPage() {
  const { can } = usePermission();
  const list = useLeadListFilters();
  const showDeleted = list.showDeleted && can("leads.delete");
  const [form, setForm] = useState(null); // { lead } while the form is open, lead: null adds one

  // Fetch the leads using the leads API, or only the deleted ones
  const leadsQuery = useQuery(
    showDeleted
      ? { queryKey: QUERY_KEYS.DELETED_LEADS, queryFn: fetchDeletedLeads }
      : { queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads },
  );
  const allLeads = leadsQuery.data ?? NO_LEADS;
  const byHistory = useLeadHistoryFilter(allLeads, list.filters);
  const leads = byHistory.leads;
  const isLoading = leadsQuery.isPending || byHistory.isLoading;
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
          leads={allLeads}
          matchingLeads={matchingLeads}
          isLoading={isLoading || preferencesQuery.isPending}
        />
      </>
    );
  }

  return (
    <PageLayout
      heading="Leads"
      description="Everyone who may become a client, and what to do next."
      tabs={<LeadsTabs activeId="list" />}
      error={(leadsQuery.error ?? byHistory.error)?.message}
      onRetry={() => {
        void leadsQuery.refetch();
        byHistory.reload();
      }}
      actions={
        showDeleted ? null : (
          <PermissionButton permission="leads.create" variant="accent" type="button" onClick={() => setForm({ lead: null })}>
            <Plus aria-hidden="true" />
            Add lead
          </PermissionButton>
        )
      }
      dialog={form ? <LeadFormSheet lead={form.lead} onClose={() => setForm(null)} /> : null}
    >
      {showDeleted ? <DeletedLeadsNotice onApplyView={list.applyView} /> : null}
      {leadsQuery.isLoadingError || byHistory.isLoadingError ? null : (
        <>
          {showDeleted ? null : <LeadNumbers leads={leads} list={list} isLoading={isLoading} />}
          <LeadsTable
            matchingLeads={matchingLeads}
            list={list}
            columns={columns}
            isLoading={isLoading || preferencesQuery.isPending}
            showDeleted={showDeleted}
            renderTools={renderTools}
            onAdd={() => setForm({ lead: null })}
            onEdit={(lead) => setForm({ lead })}
          />
        </>
      )}
    </PageLayout>
  );
}
