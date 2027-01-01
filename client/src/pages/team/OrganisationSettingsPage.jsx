import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { DeleteOrganisationCard } from "@/components/organisation/DeleteOrganisationCard";
import { OrganisationForm } from "@/components/organisation/OrganisationForm";
import { OrganisationLogoCard } from "@/components/organisation/OrganisationLogoCard";
import { OrganisationKeysCard } from "@/components/organisation/OrganisationKeysCard";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchOrganisation } from "@/services/organisation/organisationService";

// Settings → Organisation: the name, contact details, logo and keys of the agency. Only for admins
export function OrganisationSettingsPage() {
  const { isAppOwner } = useAuth();

  // Fetch the organisation using the organisation API
  const organisationQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATION, queryFn: fetchOrganisation });

  return (
    <PageLayout
      heading="Settings"
      description="Keep the name, contact details, logo and keys of your organisation up to date."
      tabs={<SettingsTabs activeId="organisation" />}
      error={organisationQuery.error?.message}
      onRetry={() => void organisationQuery.refetch()}
    >
      <div className="max-w-2xl space-y-section">
        {organisationQuery.isPending ? (
          <div className="card-surface px-4 py-2 sm:px-5">
            <RowsSkeleton rows={6} />
          </div>
        ) : null}
        {organisationQuery.data ? (
          <>
            <FadeIn>
              <OrganisationForm organisation={organisationQuery.data} />
            </FadeIn>
            <FadeIn>
              <OrganisationLogoCard organisation={organisationQuery.data} />
            </FadeIn>
          </>
        ) : null}
        <FadeIn>
          <OrganisationKeysCard />
        </FadeIn>
        {/* The organisation of the owner of the app can't be deleted */}
        {organisationQuery.data && !isAppOwner ? (
          <FadeIn>
            <DeleteOrganisationCard organisation={organisationQuery.data} />
          </FadeIn>
        ) : null}
      </div>
    </PageLayout>
  );
}
