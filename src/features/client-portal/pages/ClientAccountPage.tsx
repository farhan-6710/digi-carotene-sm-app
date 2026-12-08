import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { Phantom } from "@/shared/components/Phantom";
import { ClientSocialLinks } from "@/features/client-portal/components/ClientSocialLinks";
import { useClientPortal } from "@/features/client-portal/hooks/useClientPortal";
import { buildClientStatCards } from "@/features/client-portal/utils/clientStats";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AccountHeader } from "@/shared/components/account/AccountHeader";
import { AccountDetailsCard } from "@/shared/components/account/AccountDetailsCard";
import type { AccountDetailRow } from "@/shared/types/account";
import { AccountPanelCard } from "@/shared/components/account/AccountPanelCard";
import { AccountPasswordCard } from "@/shared/components/account/AccountPasswordCard";
import { AccountStatsGrid } from "@/shared/components/account/AccountStatsGrid";
import { PageShell } from "@/shared/components/PageShell";
import { BRAND } from "@/shared/constants/brand";
import {
  getUserAuthProvider,
  getUserEmail,
  getUserJoinedDate,
} from "@/shared/utils/authUserDisplay";

export function ClientAccountPage() {
  const { user } = useAuth();
  const {
    client,
    projects,
    devProjects,
    otherProjects,
    posts,
    productionPlans,
    loading,
    error,
  } = useClientPortal();

  const stats = buildClientStatCards(
    posts,
    projects,
    productionPlans,
    devProjects,
    otherProjects,
  ).map((stat) => ({
    label: stat.label,
    value: loading ? "—" : stat.value,
  }));

  const brandDetails: AccountDetailRow[] = client
    ? [
        { label: "Brand", value: client.client_name },
        { label: "Email", value: getUserEmail(user) },
        ...(client.mobile_number
          ? [{ label: "Mobile", value: client.mobile_number }]
          : []),
        ...(client.website_name
          ? [{ label: "Website", value: client.website_name }]
          : []),
        { label: "Joined", value: getUserJoinedDate(user) },
        { label: "Sign-in method", value: getUserAuthProvider(user) },
      ]
    : [
        { label: "Email", value: getUserEmail(user) },
        { label: "Sign-in method", value: getUserAuthProvider(user) },
      ];

  const bio = client
    ? `Client portal account for ${client.client_name}. View posts, projects, production plans, and sign out here.`
    : `Your ${BRAND.name} client portal account.`;

  return (
    <PageShell
      heading="Account"
      description={`Your sign-in, brand on file with ${BRAND.name}, and content performance snapshot.`}
      error={error && !loading ? error : null}
    >
      <AccountHeader user={user} roleLabel="Client account" bio={bio} />

      {loading ? (
        <Phantom>
          <AccountStatsGrid stats={stats} />
        </Phantom>
      ) : (
        <AccountStatsGrid stats={stats} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {loading ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-2 shadow-sm lg:col-span-2">
            <RowsSkeleton rows={4} />
          </div>
        ) : (
          <>
            <AccountDetailsCard title="Brand & login details" details={brandDetails} />
            <AccountPanelCard title="Social profiles">
              {projects.length > 0 ? (
                <ClientSocialLinks projects={projects} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Brand details unavailable.
                </p>
              )}
            </AccountPanelCard>
            <AccountPasswordCard user={user} />
          </>
        )}
      </div>
    </PageShell>
  );
}
