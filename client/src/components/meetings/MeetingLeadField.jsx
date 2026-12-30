import { useQuery } from "@tanstack/react-query";

import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchLeads } from "@/services/crm/leadsService";

// The field to pick which lead the meeting is with. onPick gets the whole lead
export function MeetingLeadField({ leadId, onPick, disabled }) {
  const { can } = usePermission();

  // Fetch the leads to pick from
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const leads = (leadsQuery.data ?? []).filter((lead) => !lead.converted_client_id && can("leads.update", lead));
  const options = leads.map((lead) => ({ value: lead.id, label: [lead.name, lead.company].filter(Boolean).join(", ") }));

  return (
    <>
      {leadsQuery.isError ? (
        <ErrorBanner message={leadsQuery.error.message} onRetry={() => void leadsQuery.refetch()} />
      ) : null}
      <LeadSelectField
        label="Lead *"
        value={leadId}
        onChange={(id) => id && onPick(leads.find((lead) => lead.id === id))}
        options={options}
        placeholder={leadsQuery.isLoadingError ? "The leads did not load" : undefined}
        isLoading={leadsQuery.isPending}
        disabled={disabled}
      />
    </>
  );
}
