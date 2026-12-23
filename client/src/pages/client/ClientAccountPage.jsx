import { useQuery } from "@tanstack/react-query";

import { AccountDetailsCard } from "@/components/account/AccountDetailsCard";
import { AccountHeader } from "@/components/account/AccountHeader";
import { AccountPanelCard } from "@/components/account/AccountPanelCard";
import { AccountPasswordCard } from "@/components/account/AccountPasswordCard";
import { ClientAccountStats } from "@/components/client-portal/ClientAccountStats";
import { ClientSocialLinks } from "@/components/client-portal/ClientSocialLinks";
import { PageLayout } from "@/components/layout/PageLayout";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { BRAND } from "@/constants/shared/brand";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { getUserAuthProvider, getUserEmail, getUserJoinedDate } from "@/utils/auth/authUserDisplay";

// The rows of "Brand & login details". Without a client only the login
function getDetails(client, user) {
  const email = { label: "Email", value: getUserEmail(user) };
  const signInMethod = { label: "Sign-in method", value: getUserAuthProvider(user) };
  if (!client) return [email, signInMethod];

  return [
    { label: "Brand", value: client.client_name },
    email,
    ...(client.mobile_number ? [{ label: "Mobile", value: client.mobile_number }] : []),
    ...(client.website_name ? [{ label: "Website", value: client.website_name }] : []),
    { label: "Joined", value: getUserJoinedDate(user) },
    signInMethod,
  ];
}

// The account of a client: login, numbers, brand details, social profiles and password.
// Signing out and the password also work when nothing else loads
export function ClientAccountPage() {
  const { user } = useAuth();
  const { clientId, clientQuery, problem } = useOwnClient();
  const client = clientQuery.data;

  // Fetch the social media projects with their social links
  const smProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const isLoading = !problem && (clientQuery.isPending || smProjects.isPending);

  return (
    <PageLayout
      heading="Account"
      description={`Your sign-in, brand on file with ${BRAND.name}, and content performance snapshot.`}
      error={problem ?? clientQuery.error?.message}
      onRetry={problem ? undefined : () => void clientQuery.refetch()}
    >
      <AccountHeader
        user={user}
        roleLabel="Client account"
        bio={
          client
            ? `Client portal account for ${client.client_name}. View posts, projects, production plans, and sign out here.`
            : `Your ${BRAND.name} client portal account.`
        }
      />

      {problem ? null : <ClientAccountStats clientId={clientId} />}

      <div className="grid gap-6 lg:grid-cols-2">
        {isLoading ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-2 shadow-sm lg:col-span-2">
            <RowsSkeleton rows={4} />
          </div>
        ) : (
          <>
            <AccountDetailsCard title="Brand & login details" details={getDetails(client, user)} />
            <AccountPanelCard title="Social profiles">
              {smProjects.error ? (
                <ErrorBanner message={smProjects.error.message} onRetry={() => void smProjects.refetch()} />
              ) : null}
              {smProjects.data?.length ? <ClientSocialLinks projects={smProjects.data} /> : null}
              {!smProjects.isLoadingError && !smProjects.data?.length ? (
                <p className="text-sm text-muted-foreground">Brand details unavailable.</p>
              ) : null}
            </AccountPanelCard>
            <AccountPasswordCard user={user} />
          </>
        )}
      </div>
    </PageLayout>
  );
}
