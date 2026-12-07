import { ProjectCommitmentsTable } from "@/features/sm-projects/components/ProjectCommitmentsTable";
import { PROJECT_COMMITMENTS_PATH } from "@/features/sm-projects/constants/projectCommitments";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";
import { TeamMyTodosCard } from "@/features/team-dashboard/components/TeamMyTodosCard";
import { TeamNeedsAttention } from "@/features/team-dashboard/components/TeamNeedsAttention";
import { TeamTodaysPosts } from "@/features/team-dashboard/components/TeamTodaysPosts";
import { TeamPostingChart } from "@/features/team-dashboard/components/TeamPostingChart";
import { useTeamDashboardPostStatusChange } from "@/features/team-dashboard/hooks/useTeamDashboardPostStatusChange";
import { useTeamDashboardQuery } from "@/features/team-dashboard/hooks/useTeamDashboardQuery";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { TeamCrmStatCards } from "@/features/team-dashboard/components/TeamCrmStatCards";
import { StatsCards } from "@/shared/components/StatsCards";

export function TeamDashboardPage() {
  const { filter, dateFilterProps } = useDateFiltersTwo();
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
          <ListingFiltersChrome
            title="Date filters"
            activeCount={1}
            className="w-full sm:w-auto"
          >
            <DateFiltersTwo {...dateFilterProps} />
          </ListingFiltersChrome>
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
          <TeamMyTodosCard />
        </PageContent>
      </div>
    </PageContent>
  );
}
