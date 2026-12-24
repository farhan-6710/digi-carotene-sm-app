import { useContext } from "react";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { GrowthTabs } from "@/components/growth/shared/GrowthTabs";
import { SocialMediaControls } from "@/components/growth/social-media/SocialMediaControls";
import { PageLayout } from "@/components/layout/PageLayout";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { FOLLOWER_DAYS_NOTE } from "@/constants/growth/accounts/accounts";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthSelectedOrganicAccount } from "@/hooks/growth/shared/useGrowthSelectedOrganicAccount";
import { useSocialMediaPeriod } from "@/hooks/growth/social-media/useSocialMediaPeriod";
import { GrowthPortalContext } from "@/providers/growthPortalContext";
import { isSyncStale } from "@/utils/growth/shared/syncAge";

// The frame of Overview and Posts: the title, the tabs, what is chosen and how new the numbers are.
// renderInstagram, renderFacebook: the content, with { account, profile, range }
export function SocialMediaLayout({ activeTab, renderInstagram, renderFacebook }) {
  const { headings, descriptions } = useContext(GrowthPortalContext);
  const { range, periodProps } = useSocialMediaPeriod();
  const { refetchOrganic, modalProps } = useAccountRefetch();
  const accounts = useGrowthSelectedOrganicAccount();
  const { activeAccount, activeInstagramProfile, hasAccounts } = accounts;
  const isInstagram = activeAccount?.platform === "instagram";

  return (
    <PageLayout
      heading={headings.social}
      description={descriptions.social}
      tabs={<GrowthTabs activeId={activeTab} />}
      actions={
        <>
          <AskPulseButton />
          {isInstagram ? (
            <GrowthRefetchButton disabled={modalProps.open} onClick={() => refetchOrganic(activeAccount)} />
          ) : null}
        </>
      }
      error={accounts.error}
      onRetry={accounts.retry}
      dialog={<GrowthRefetchModal {...modalProps} footnote={FOLLOWER_DAYS_NOTE} />}
    >
      {hasAccounts ? (
        <div className="space-y-3">
          <SocialMediaControls periodProps={periodProps} />
          {isInstagram ? (
            <GrowthStaleDataBanner
              lastSyncedAt={activeAccount.last_synced_at}
              isStale={isSyncStale(activeAccount.last_synced_at)}
            />
          ) : (
            <p className="text-xs text-muted-foreground">
              Straight from Facebook, always up to yesterday. The numbers go back 90 days.
            </p>
          )}
        </div>
      ) : null}

      {/* As high as the screen, so a short list does not move the tabs and the row above */}
      <div className="space-y-6">
        {accounts.isLoading ? (
          <>
            <StatsCards cards={[]} isLoading />
            <ChartSkeleton count={2} />
          </>
        ) : accounts.isLoadingError ? null : !hasAccounts ? (
          <GrowthNoAccountsEmpty accountKind="organic" />
        ) : isInstagram ? (
          renderInstagram({ account: activeAccount, profile: activeInstagramProfile, range })
        ) : (
          renderFacebook({ account: activeAccount, range })
        )}
      </div>
    </PageLayout>
  );
}
