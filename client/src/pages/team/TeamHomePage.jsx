import { format } from "date-fns";

import { HomeThisMonth } from "@/components/home/HomeThisMonth";
import { HomeToday } from "@/components/home/HomeToday";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageTabs } from "@/components/shared/PageTabs";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { HOME_TAB_PARAM, HOME_TABS } from "@/constants/home/home";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { useUrlParam } from "@/hooks/shared/useUrlParam";

const TAB_IDS = HOME_TABS.map((tab) => tab.id);

// The first page of the team portal: the work of today, and the numbers of the month. Only the open tab loads its data
export function TeamHomePage() {
  const [tab] = useUrlParam(HOME_TAB_PARAM, "today", TAB_IDS);
  const { period, periodProps } = usePeriod();
  const isMonth = tab === "month";

  return (
    <PageLayout
      heading="Home"
      description={format(new Date(), "EEEE, MMMM d")}
      actions={isMonth ? <PeriodPicker {...periodProps} /> : null}
      tabs={<PageTabs label="Parts of Home" items={HOME_TABS} activeId={tab} />}
    >
      {isMonth ? <HomeThisMonth period={period} /> : <HomeToday />}
    </PageLayout>
  );
}
