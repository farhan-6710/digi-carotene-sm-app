import { ProjectCommitmentsTable } from "@/components/projects/ProjectCommitmentsTable";
import { PROJECT_COMMITMENTS_PATH } from "@/constants/projects/projectCommitments";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { TeamNeedsAttention } from "@/components/dashboard/TeamNeedsAttention";
import { TeamTodaysPosts } from "@/components/dashboard/TeamTodaysPosts";
import { TeamPostingChart } from "@/components/dashboard/TeamPostingChart";
import { useTeamDashboardPostStatusChange } from "@/hooks/dashboard/useTeamDashboardPostStatusChange";
import { useTeamDashboardQuery } from "@/hooks/dashboard/useTeamDashboardQuery";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamCrmStatCards } from "@/components/dashboard/TeamCrmStatCards";
import { StatsCards } from "@/components/shared/StatsCards";
import { TodoList } from "@/components/todos/TodoList";
import { TEAM_DASHBOARD_POST_LIST_MAX_HEIGHT } from "@/constants/dashboard/teamDashboardPosts";

export function TeamDashboardPage() {
  const { filter, dateFilterProps } = useDateFilters();
  const {
    statCards,
    projectCommitments,
    todaysPosts,
    needsAttentionItems,
    isLoading,
    error,
    updateTodayPostStatus,
  } = useTeamDashboardQuery(filter);
  const { changeStatus, updatingPostId } = useTeamDashboardPostStatusChange();

  return (
    <PageContent>
      <PageHeader
        heading="Dashboard"
        description="Agency overview — team workload, posts publishing comparison, and posts needing attention."
        actions={
          <TableFilters
            title="Date filters"
            activeCount={1}
            className="w-full sm:w-auto"
          >
            <DateFilters {...dateFilterProps} />
          </TableFilters>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <TeamCrmStatCards />
      <StatsCards cards={statCards} isLoading={isLoading} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <PageContent className="space-y-6 lg:col-span-2">
          <TeamPostingChart />
          <ProjectCommitmentsTable
            rows={projectCommitments}
            isLoading={isLoading}
            dateFilterProps={dateFilterProps}
            viewAllPath={PROJECT_COMMITMENTS_PATH}
            paginated={false}
            title="Project commitments"
            description="Top projects by committed content volume."
          />
        </PageContent>

        <PageContent className="space-y-6 lg:col-span-1">
          <TeamTodaysPosts
            items={todaysPosts}
            isLoading={isLoading}
            error={error}
            updatingPostId={updatingPostId}
            onStatusChange={(postId, status) => {
              const item = todaysPosts.find((row) => row.id === postId);
              if (!item) {
                return;
              }

              void changeStatus(
                postId,
                status,
                item.postStatus,
                updateTodayPostStatus,
              );
            }}
          />
          <TeamNeedsAttention
            items={needsAttentionItems}
            isLoading={isLoading}
            error={error}
          />
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <TodoList listClassName={TEAM_DASHBOARD_POST_LIST_MAX_HEIGHT} />
          </div>
        </PageContent>
      </div>
    </PageContent>
  );
}
