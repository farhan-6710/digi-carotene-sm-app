import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { LeadPageContent } from "@/components/crm/LeadPageContent";
import { LeadDetailSkeleton } from "@/components/crm/skeletons/LeadDetailSkeleton";
import { PageContent } from "@/components/layout/PageContent";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { fetchLead } from "@/services/crm/leadsService";

const backButton = <BackLinkButton to={LEADS_MANAGEMENT_PATH} label="Back to leads" />;

// One lead: its details, open work and timeline
export function LeadDetailPage() {
  const { leadId } = useParams();
  const members = useCrmMembers();

  // Fetch the lead, and everything on its timeline, using the leads API
  const leadQuery = useQuery({ queryKey: QUERY_KEYS.LEAD(leadId), queryFn: () => fetchLead(leadId) });

  if (leadQuery.isPending || members.isLoading) {
    return (
      <PageContent>
        {backButton}
        <LeadDetailSkeleton />
      </PageContent>
    );
  }

  return (
    <PageContent>
      {backButton}
      {leadQuery.isError ? (
        <ErrorBanner message={leadQuery.error.message} onRetry={() => void leadQuery.refetch()} />
      ) : null}
      {leadQuery.data === null ? (
        <div className="rounded-xl border border-border bg-card px-4 py-12 text-center">
          <p className="font-semibold">Lead not available</p>
          <p className="text-sm text-muted-foreground">It may have been removed, or you do not have access.</p>
        </div>
      ) : null}
      {/* key: what was typed for one lead never shows on another */}
      {leadQuery.data ? <LeadPageContent key={leadId} data={leadQuery.data} /> : null}
    </PageContent>
  );
}
