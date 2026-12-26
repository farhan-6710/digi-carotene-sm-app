import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { LeadPageContent } from "@/components/leads/LeadPageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { fetchLead } from "@/services/crm/leadsService";
import { goBack } from "@/utils/shared/goBack";

// One lead: who it is, the next step, its timeline and details
export function LeadDetailPage() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const members = useCrmMembers();

  // Back to where the user came from, such as page 2 of a filtered list or Follow-ups
  const back = {
    to: LEADS_PATH,
    label: "Back",
    onClick: (event) => {
      event.preventDefault();
      goBack(navigate, location, LEADS_PATH);
    },
  };

  // Fetch the lead, and everything on its timeline, using the leads API
  const leadQuery = useQuery({ queryKey: QUERY_KEYS.LEAD(leadId), queryFn: () => fetchLead(leadId) });

  if (leadQuery.isPending || members.isLoading) return <DetailPageSkeleton back={back} hasPicture />;

  const error = leadQuery.isError ? (
    <ErrorBanner message={leadQuery.error.message} onRetry={() => void leadQuery.refetch()} />
  ) : null;

  if (!leadQuery.data) {
    return (
      <PageContent>
        <PageHeader
          heading="Lead"
          description={error ? "" : "This lead is not here. It may be deleted, or you may not see it."}
          back={back}
        />
        {error}
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      {/* key: what was typed for one lead never shows on another */}
      <LeadPageContent key={leadId} data={leadQuery.data} back={back} errorBanner={error} />
    </PageContent>
  );
}
