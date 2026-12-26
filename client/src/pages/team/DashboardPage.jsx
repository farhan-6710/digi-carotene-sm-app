import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { NextShoots } from "@/components/dashboard/NextShoots";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { TodaysWork } from "@/components/dashboard/TodaysWork";
import { PageLayout } from "@/components/layout/PageLayout";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermission } from "@/hooks/shared/usePermission";
import { cn } from "@/lib/utils";

// The first page of the team portal: the numbers, how the work is going, what happens today and what needs you.
// Each part loads and fails on its own, and is there only for who may open its page. The period is only for the numbers of
// the team, clients and leads
export function DashboardPage() {
  const { can } = usePermission();
  const canSeePromised = can("projects.read") && can("posts.read");
  const canSeePlans = can("productionPlans.read");
  const { period, range, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Dashboard"
      description="How the work is going, what happens today and what needs you."
      actions={
        can("team.read") || can("clients.read") || can("leads.read") ? (
          <PeriodPicker {...periodProps} label="Period of the numbers" size="default" />
        ) : null
      }
    >
      <DashboardNumbers period={period} range={range} />
      <TodaysWork />
      <div className={cn("empty:hidden", canSeePromised && canSeePlans && DASHBOARD_ROW_CLASS)}>
        {canSeePromised ? <ProjectsBehind /> : null}
        {canSeePlans ? <NextShoots /> : null}
      </div>
    </PageLayout>
  );
}
