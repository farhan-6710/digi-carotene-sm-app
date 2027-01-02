import { useMemo } from "react";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { NoAccountsYet } from "@/components/results/accounts/NoAccountsYet";
import { UpdateNumbersButton } from "@/components/results/shared/UpdateNumbersButton";
import { UpdateNumbersDialog } from "@/components/results/shared/UpdateNumbersDialog";
import { NumbersAgeNotice } from "@/components/results/shared/NumbersAgeNotice";
import { ResultsTabs } from "@/components/results/shared/ResultsTabs";
import { SocialMediaControls } from "@/components/results/social-media/SocialMediaControls";
import { PageLayout } from "@/components/layout/PageLayout";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { FOLLOWER_DAYS_NOTE } from "@/constants/results/accounts/accounts";
import { PERIOD_PARAM } from "@/constants/results/social-media/socialMedia";
import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { useAccountRefetch } from "@/hooks/results/shared/useAccountRefetch";
import { useAutomaticUpdate } from "@/hooks/results/shared/useAutomaticUpdate";
import { useResultsPortal } from "@/hooks/results/shared/useResultsPortal";
import { useSelectedSocialAccount } from "@/hooks/results/shared/useSelectedSocialAccount";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { isSyncStale } from "@/utils/results/shared/syncAge";
import { readPeriodParam, toPeriodParam } from "@/utils/results/social-media/periodParam";
import { toIsoDay } from "@/utils/shared/isoDay";
import { getPeriodRange } from "@/utils/shared/periods";

// The period of the social media pages. It is in the address, so the tabs, a post and Back keep it.
// range: { from, to } as text, or {} for "All"
function useSocialMediaPeriod() {
  const [param, setParam] = useUrlParam(PERIOD_PARAM, toPeriodParam(DEFAULT_PERIOD));
  const period = useMemo(() => readPeriodParam(param), [param]);
  const range = useMemo(() => {
    const days = getPeriodRange(period);
    return days ? { from: toIsoDay(days.from), to: toIsoDay(days.to) } : {};
  }, [period]);

  return { range, periodProps: { value: period, onChange: (next) => setParam(toPeriodParam(next)) } };
}

// The frame of Overview and Posts: the title, the tabs, what is chosen and how new the numbers are.
// renderInstagram, renderFacebook: the content, with { account, profile, range }
export function SocialMediaLayout({ activeTab, renderInstagram, renderFacebook }) {
  const { headings, descriptions } = useResultsPortal();
  const { range, periodProps } = useSocialMediaPeriod();
  const { refetchOrganic, dialogProps } = useAccountRefetch();
  const accounts = useSelectedSocialAccount();
  const { activeAccount, activeInstagramProfile, hasAccounts } = accounts;
  const { isUpdating, hasFailed } = useAutomaticUpdate(activeAccount);
  const isInstagram = activeAccount?.platform === "instagram";
  // Nothing below the controls shows before the accounts have loaded
  const isLoaded = !accounts.isLoading && !accounts.isLoadingError;

  return (
    <PageLayout
      heading={headings.social}
      description={descriptions.social}
      tabs={<ResultsTabs activeId={activeTab} />}
      actions={
        <>
          <AskPulseButton />
          {isInstagram ? (
            <UpdateNumbersButton isUpdating={isUpdating} onClick={() => refetchOrganic(activeAccount)} />
          ) : null}
        </>
      }
      error={accounts.error}
      onRetry={accounts.retry}
      dialog={<UpdateNumbersDialog {...dialogProps} footnote={FOLLOWER_DAYS_NOTE} />}
      controls={
        hasAccounts ? (
          <div className="space-y-3">
            <SocialMediaControls periodProps={periodProps} />
            {isInstagram ? (
              <NumbersAgeNotice
                lastSyncedAt={activeAccount.last_synced_at}
                isStale={isSyncStale(activeAccount.last_synced_at)}
                isUpdating={isUpdating}
                hasFailed={hasFailed}
              />
            ) : (
              <p className="text-xs text-muted-foreground">
                You see the numbers up to yesterday. You can look back 90 days.
              </p>
            )}
          </div>
        ) : null
      }
    >
      <div className="space-y-section">
        {accounts.isLoading ? (
          <>
            <StatsCards cards={[]} isLoading />
            <ChartSkeleton count={2} />
          </>
        ) : null}
        {isLoaded && !hasAccounts ? <NoAccountsYet kind="social" /> : null}
        {isLoaded && isInstagram ? renderInstagram({ account: activeAccount, profile: activeInstagramProfile, range }) : null}
        {isLoaded && hasAccounts && !isInstagram ? renderFacebook({ account: activeAccount, range }) : null}
      </div>
    </PageLayout>
  );
}
