import { TeamCrmStatCards } from "@/components/dashboard/TeamCrmStatCards";
import { TeamNeedsAttention } from "@/components/dashboard/TeamNeedsAttention";
import { TeamPostingChart } from "@/components/dashboard/TeamPostingChart";
import { TeamProjectCommitments } from "@/components/dashboard/TeamProjectCommitments";
import { TeamStatCards } from "@/components/dashboard/TeamStatCards";
import { TeamTodaysPosts } from "@/components/dashboard/TeamTodaysPosts";
import { PageContent } from "@/components/layout/PageContent";
import { PageLayout } from "@/components/layout/PageLayout";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TodoList } from "@/components/todos/TodoList";
import { TEAM_DASHBOARD_LIST_MAX_HEIGHT } from "@/constants/dashboard/teamDashboard";
import { usePeriod } from "@/hooks/shared/usePeriod";

// The first page of the team portal. Each part loads and fails on its own
export function TeamDashboardPage() {
  const { period, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Dashboard"
      description="Agency overview — team workload, posts publishing comparison, and posts needing attention."
      actions={
        <PeriodPicker {...periodProps} />
      }
    >
      <TeamCrmStatCards />
      <TeamStatCards period={period} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <PageContent className="space-y-6 lg:col-span-2">
          <TeamPostingChart />
          <TeamProjectCommitments periodProps={periodProps} />
        </PageContent>

        <PageContent className="space-y-6 lg:col-span-1">
          <TeamTodaysPosts />
          <TeamNeedsAttention />
          <div className="rounded-2xl border border-border bg-card p-6">
            <TodoList listClassName={TEAM_DASHBOARD_LIST_MAX_HEIGHT} />
          </div>
        </PageContent>
      </div>
    </PageLayout>
  );
}
