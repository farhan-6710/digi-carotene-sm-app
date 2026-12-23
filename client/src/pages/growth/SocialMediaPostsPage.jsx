import { useContext } from "react";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { FacebookContent } from "@/components/growth/content/FacebookContent";
import { InstagramContent } from "@/components/growth/content/InstagramContent";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { GrowthTabs } from "@/components/growth/shared/GrowthTabs";
import { OrganicNumbersSkeleton } from "@/components/growth/shared/OrganicNumbersSkeleton";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedOrganicAccount } from "@/hooks/growth/shared/useGrowthSelectedOrganicAccount";
import { GrowthPortalContext } from "@/providers/growthPortalContext";
import { isSyncStale } from "@/utils/growth/shared/syncAge";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

// How each post of one Instagram or Facebook account did in the chosen period
export function SocialMediaPostsPage() {
  const { headings } = useContext(GrowthPortalContext);
  const { range, periodProps } = useGrowthDateRange();
  const { refetchOrganic, modalProps } = useAccountRefetch();
  const accounts = useGrowthSelectedOrganicAccount();
  const { activeAccount, activeInstagramProfile, hasAccounts } = accounts;
  const isFacebook = activeAccount?.platform === "facebook";
  const canRefetch = activeAccount?.platform === "instagram";

  return (
    <PageContent>
      <PageHeader
        heading={headings.social}
        description={
          isFacebook
            ? "See how Facebook Page posts perform across reactions, comments, and shares."
            : "Break down how individual posts perform across formats and engagement."
        }
        actions={
          hasAccounts ? (
            <>
              <GrowthOrganicAccountSelect />
              {canRefetch ? (
                <GrowthRefetchButton disabled={modalProps.open} onClick={() => refetchOrganic(activeAccount)} />
              ) : null}
              <PeriodPicker {...periodProps} size="default" />
            </>
          ) : null
        }
      />

      <GrowthTabs activeId="posts" />

      {canRefetch ? (
        <GrowthStaleDataBanner
          lastSyncedAt={activeAccount.last_synced_at}
          isStale={isSyncStale(activeAccount.last_synced_at)}
          onRefetch={() => refetchOrganic(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal {...modalProps} footnote="Follower history covers about the last 30 days (Meta limit)." />

      {accounts.error ? <ErrorBanner message={accounts.error} onRetry={accounts.retry} /> : null}

      {accounts.isLoading ? (
        <OrganicNumbersSkeleton />
      ) : accounts.isLoadingError ? null : !hasAccounts ? (
        <GrowthNoAccountsEmpty accountKind="organic" />
      ) : isFacebook ? (
        <FacebookContent account={activeAccount} range={range} />
      ) : (
        <InstagramContent profile={activeInstagramProfile} range={range} />
      )}
    </PageContent>
  );
}
