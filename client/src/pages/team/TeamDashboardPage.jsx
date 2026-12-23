import { TeamCrmStatCards } from "@/components/dashboard/TeamCrmStatCards";
import { TeamNeedsAttention } from "@/components/dashboard/TeamNeedsAttention";
import { TeamPostingChart } from "@/components/dashboard/TeamPostingChart";
import { TeamProjectCommitments } from "@/components/dashboard/TeamProjectCommitments";
import { TeamStatCards } from "@/components/dashboard/TeamStatCards";
import { TeamTodaysPosts } from "@/components/dashboard/TeamTodaysPosts";
import { PageContent } from "@/components/layout/PageContent";
import { PageLayout } from "@/components/layout/PageLayout";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { TodoList } from "@/components/todos/TodoList";
import { TEAM_DASHBOARD_LIST_MAX_HEIGHT } from "@/constants/dashboard/teamDashboard";
import { useDateFilters } from "@/hooks/shared/useDateFilters";

// The first page of the team portal. Each part loads and fails on its own
export function TeamDashboardPage() {
  const { filter, dateFilterProps } = useDateFilters();

  return (
    <PageLayout
      heading="Dashboard"
      description="Agency overview — team workload, posts publishing comparison, and posts needing attention."
      actions={
        <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
          <DateFilters {...dateFilterProps} />
        </TableFilters>
      }
    >
      <TeamCrmStatCards />
      <TeamStatCards filter={filter} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <PageContent className="space-y-6 lg:col-span-2">
          <TeamPostingChart />
          <TeamProjectCommitments dateFilterProps={dateFilterProps} />
        </PageContent>

        <PageContent className="space-y-6 lg:col-span-1">
          <TeamTodaysPosts />
          <TeamNeedsAttention />
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <TodoList listClassName={TEAM_DASHBOARD_LIST_MAX_HEIGHT} />
          </div>
        </PageContent>
      </div>
    </PageLayout>
  );
}
