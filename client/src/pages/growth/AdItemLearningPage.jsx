import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { AdItemHeader } from "@/components/growth/detail/AdItemHeader";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { LearningResults } from "@/components/growth/learning/LearningResults";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAdItemPaths } from "@/hooks/growth/campaigns/useAdItemPaths";
import { useSelectedAdAccount } from "@/hooks/growth/shared/useSelectedAdAccount";
import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { loadLearning } from "@/utils/growth/learning/loadLearning";

// The Learning tab of one campaign, ad set or ad: what does well, what does not, and compared with what
export function AdItemLearningPage() {
  const accounts = useSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const itemPaths = useAdItemPaths();
  const { level, itemId, label, back } = itemPaths;
  const [rangeDays, setRangeDays] = useState(7);
  const [pickedKpi, setPickedKpi] = useState(null);

  // Fetch the days, the KPI settings and the benchmarks
  const query = useQuery({
    queryKey: QUERY_KEYS.LEARNING(accountId, level, itemId),
    queryFn: () => loadLearning(level, activeAccount, itemId),
    enabled: Boolean(activeAccount),
  });
  const learning = query.data;
  const chartKpi = pickedKpi ?? learning?.kpi_config.primary_kpi;
  const view = useMemo(
    () => (learning && activeAccount ? buildCampaignLearningView({ learning, account: activeAccount, rangeDays, chartKpi }) : null),
    [learning, activeAccount, rangeDays, chartKpi],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  if (accounts.isLoading || (accountId && query.isPending)) return <DetailPageSkeleton back={back} />;
  if (!view) {
    return (
      <GrowthDetailError
        back={back}
        entity="Learning"
        message={error ?? `There are no numbers for this ${label} yet.`}
        onRetry={error ? retry : undefined}
      />
    );
  }

  return (
    <PageContent className="space-y-5">
      <AdItemHeader name={view.name} itemPaths={itemPaths} activeTab="learning" account={activeAccount} />
      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      <LearningResults
        view={view}
        days={learning.days}
        item={{ adAccountId: accountId, level, itemId }}
        rangeDays={rangeDays}
        onRangeDaysChange={setRangeDays}
        chartKpi={chartKpi}
        onChartKpiChange={setPickedKpi}
      />
    </PageContent>
  );
}
