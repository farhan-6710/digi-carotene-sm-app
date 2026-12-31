import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { LeadPageContent } from "@/components/leads/LeadPageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { fetchLead } from "@/services/leads/leadsService";
import { goBack } from "@/utils/shared/goBack";

// One lead: who it is, the next step, its timeline and details
export function LeadDetailPage() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const config = useCrmSettings();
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

  function loadAgain() {
    void leadQuery.refetch();
    void members.reload();
    void config.reload();
  }

  if (leadQuery.isPending || members.isLoading || config.isLoading) return <DetailPageSkeleton back={back} hasPicture />;

  // Without the members or the settings the page still works, but names and labels can be wrong
  const error = leadQuery.error?.message ?? members.error ?? config.error;
  const errorBanner = error ? <ErrorBanner message={error} onRetry={loadAgain} /> : null;

  if (!leadQuery.data) {
    return (
      <PageContent>
        <PageHeader
          heading="Lead"
          description={leadQuery.isError ? "" : "This lead is not here. It may be deleted, or you may not see it."}
          back={back}
        />
        {errorBanner}
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      {/* key: what was typed for one lead never shows on another */}
      <LeadPageContent key={leadId} data={leadQuery.data} back={back} errorBanner={errorBanner} />
    </PageContent>
  );
}
