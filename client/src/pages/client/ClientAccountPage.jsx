import { useQuery } from "@tanstack/react-query";

import { AccountPersonCard } from "@/components/account/AccountPersonCard";
import { BrandDetailsCard } from "@/components/account/BrandDetailsCard";
import { ContactAgencyCard } from "@/components/account/ContactAgencyCard";
import { SignInCard } from "@/components/account/SignInCard";
import { SignOutButton } from "@/components/account/SignOutButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";

// The account of a client: their brand, how to reach the agency and how they sign in.
// Signing out, the contact and the password do not wait for the brand
export function ClientAccountPage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const client = clientQuery.data;

  // Fetch the social media projects with their social links
  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const isLoading = !problem && (clientQuery.isPending || projectsQuery.isPending);
  const reload = () => {
    void clientQuery.refetch();
    void projectsQuery.refetch();
  };

  return (
    <PageLayout
      heading="Account"
      description="See your brand details and how to reach us, and manage how you sign in."
      actions={<SignOutButton />}
      error={problem ?? clientQuery.error?.message ?? projectsQuery.error?.message}
      onRetry={problem ? undefined : reload}
    >
      <AccountPersonCard about="You can follow your posts, projects and results, approve plans and book shoots." />

      <div className="grid items-start gap-section lg:grid-cols-2">
        <div className="min-w-0 space-y-section">
          <ContactAgencyCard contactName={client?.account_owner?.member_name} />
          <SignInCard emailHelp="Your access belongs to this email. To use another one, contact us." />
        </div>
        {isLoading ? (
          <div className="card-surface px-4 py-2 sm:px-5">
            <RowsSkeleton rows={5} />
          </div>
        ) : null}
        {!isLoading && client ? <BrandDetailsCard client={client} projects={projectsQuery.data} /> : null}
      </div>
    </PageLayout>
  );
}
