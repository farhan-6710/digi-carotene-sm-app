import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { GrowthPlatformComingSoon } from "@/components/growth/accounts/GrowthPlatformComingSoon";
import { FacebookOverview } from "@/components/growth/overview/FacebookOverview";
import { InstagramOverview } from "@/components/growth/overview/InstagramOverview";
import { GrowthPageFilterActions } from "@/components/growth/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { OrganicNumbersSkeleton } from "@/components/growth/shared/OrganicNumbersSkeleton";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAccount } from "@/hooks/growth/shared/useGrowthSelectedAccount";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { getOrganicDashboardMode } from "@/utils/growth/shared/platformConfig";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

// The followers and the posts of one Instagram or Facebook account in the chosen period
export function GrowthDashboardPage() {
  const { range, dateFilterProps } = useGrowthDateRange();
  const { refetchOrganic, modalProps } = useAccountRefetch();
  const accounts = useGrowthSelectedAccount();
  const { activeAccount, activeInstagramProfile, hasAccounts } = accounts;
  const isLive = hasAccounts && getOrganicDashboardMode(activeAccount.platform) === "live";
  const isFacebook = activeAccount?.platform === "facebook";
  const canRefetch = isLive && activeAccount.platform === "instagram";

  return (
    <PageContent>
      <PageHeader
        heading="Growth Overview"
        description={
          isFacebook
            ? "Page followers, media views, and engagements for the selected Facebook Page."
            : "Audience growth, reach, and interactions for the selected account."
        }
        actions={
          hasAccounts ? (
            <GrowthPageFilterActions
              accountSelect={<GrowthOrganicAccountSelect />}
              showFilters={isLive}
              filtersTitle="Date filters"
              leading={
                canRefetch ? (
                  <GrowthRefetchButton
                    disabled={modalProps.open}
                    onClick={() => void refetchOrganic(activeAccount)}
                  />
                ) : null
              }
              dateFilterProps={dateFilterProps}
            />
          ) : null
        }
      />

      {canRefetch ? (
        <GrowthStaleDataBanner
          lastSyncedAt={activeAccount.last_synced_at}
          isStale={isSyncStale(activeAccount.last_synced_at)}
          onRefetch={() => void refetchOrganic(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal
        {...modalProps}
        footnote="Follower history covers about the last 30 days (Meta limit)."
      />

      {accounts.error ? <ErrorBanner message={accounts.error} onRetry={accounts.retry} /> : null}

      {accounts.isLoading ? (
        <OrganicNumbersSkeleton />
      ) : accounts.isLoadingError ? null : !hasAccounts ? (
        <GrowthNoAccountsEmpty accountKind="organic" />
      ) : !isLive ? (
        <GrowthPlatformComingSoon platform={activeAccount.platform} surface="dashboard" />
      ) : isFacebook ? (
        <FacebookOverview
          key={`${activeAccount.id} ${range.from} ${range.to}`}
          account={activeAccount}
          range={range}
        />
      ) : (
        <InstagramOverview account={activeAccount} profile={activeInstagramProfile} range={range} />
      )}
    </PageContent>
  );
}
