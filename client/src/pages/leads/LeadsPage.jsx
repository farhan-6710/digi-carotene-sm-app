import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { DeletedLeadsNotice } from "@/components/leads/DeletedLeadsNotice";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { LeadsNumbers } from "@/components/leads/LeadsNumbers";
import { LeadsFilterBar } from "@/components/leads/LeadsFilterBar";
import { LeadsListMenu } from "@/components/leads/LeadsListMenu";
import { LeadsTable } from "@/components/leads/LeadsTable";
import { LeadsTabs } from "@/components/leads/LeadsTabs";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useLeadHistoryFilter } from "@/hooks/leads/useLeadHistoryFilter";
import { useLeadListFilters } from "@/hooks/leads/useLeadListFilters";
import { useMatchingLeads } from "@/hooks/leads/useMatchingLeads";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchCrmPreferences } from "@/services/leads/crmPreferencesService";
import { fetchDeletedLeads, fetchLeads } from "@/services/leads/leadsService";
import { toLeadColumnIds } from "@/utils/leads/leadsTableColumns";

const NO_LEADS = [];

// The list of leads. Who may delete leads can also see the deleted ones
export function LeadsPage() {
  const { can } = usePermission();
  const config = useCrmSettings();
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
  const matchingLeads = useMatchingLeads(leads, list.filters);

  // Fetch the member's own choice of columns using the CRM preferences API
  const preferencesQuery = useQuery({ queryKey: QUERY_KEYS.CRM_PREFERENCES, queryFn: fetchCrmPreferences });
  const columns = toLeadColumnIds(preferencesQuery.data?.lead_columns);

  const isLoading = leadsQuery.isPending || byHistory.isLoading || config.isLoading;
  const isLoadingTable = isLoading || preferencesQuery.isPending;
  const error = leadsQuery.error ?? byHistory.error ?? preferencesQuery.error;

  function loadAgain() {
    void leadsQuery.refetch();
    void preferencesQuery.refetch();
    void config.reload();
    byHistory.reload();
  }

  return (
    <PageLayout
      heading="Leads"
      description="Follow everyone who may become a client, and see what to do next."
      tabs={<LeadsTabs activeId="list" />}
      error={error?.message ?? config.error}
      onRetry={loadAgain}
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
          {showDeleted ? null : <LeadsNumbers leads={leads} list={list} isLoading={isLoading} />}
          <LeadsTable
            matchingLeads={matchingLeads}
            list={list}
            columns={columns}
            isLoading={isLoadingTable}
            showDeleted={showDeleted}
            tools={
              showDeleted ? null : (
                <>
                  <LeadsFilterBar filters={list.filters} onChange={list.setFilters} onClear={list.clearFilters} />
                  <LeadsListMenu
                    list={list}
                    columns={columns}
                    leads={allLeads}
                    matchingLeads={matchingLeads}
                    isLoading={isLoadingTable}
                  />
                </>
              )
            }
            onAdd={() => setForm({ lead: null })}
            onEdit={(lead) => setForm({ lead })}
          />
        </>
      )}
    </PageLayout>
  );
}
