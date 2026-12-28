import { useQuery } from "@tanstack/react-query";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { OrganisationKeyRow } from "@/components/organisation/OrganisationKeyRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchOrganisationKeys } from "@/services/organisation/organisationService";

// The Meta and Google Ads keys of the organisation: which are saved, with a field to add or replace each
export function OrganisationKeysCard() {
  // Fetch which keys are saved using the organisation API
  const keysQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATION_KEYS, queryFn: fetchOrganisationKeys });

  return (
    <CrmSettingsCard
      title="Keys"
      description="Connect Meta and Google Ads to see results for your clients."
    >
      {keysQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {keysQuery.isError ? <ErrorBanner message={keysQuery.error.message} onRetry={() => void keysQuery.refetch()} /> : null}
      {keysQuery.data ? (
        <div className="divide-y">
          <OrganisationKeyRow
            name="meta_key"
            label="Meta key"
            placeholder="Paste your Meta access token"
            isSaved={keysQuery.data.has_meta_key}
          />
          <OrganisationKeyRow
            name="google_ads_key"
            label="Google Ads key"
            placeholder="Paste your JSON key file"
            isSaved={keysQuery.data.has_google_ads_key}
          />
        </div>
      ) : null}
    </CrmSettingsCard>
  );
}
