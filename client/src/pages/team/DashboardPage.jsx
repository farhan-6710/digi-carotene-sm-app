import { DashboardNumbers } from "@/components/dashboard/DashboardNumbers";
import { NeedsAttention } from "@/components/dashboard/NeedsAttention";
import { NextShoots } from "@/components/dashboard/NextShoots";
import { PostsOnTime } from "@/components/dashboard/PostsOnTime";
import { ProjectsBehind } from "@/components/dashboard/ProjectsBehind";
import { TodayCard } from "@/components/dashboard/TodayCard";
import { PageLayout } from "@/components/layout/PageLayout";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TodoList } from "@/components/todos/TodoList";
import { DASHBOARD_COLUMN_CLASS, DASHBOARD_COLUMNS_CLASS } from "@/constants/dashboard/dashboard";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermission } from "@/hooks/shared/usePermission";

// The first page of the team portal: the numbers, how the work is going, what happens today and what needs you.
// Each part loads and fails on its own, and is there only for who may open its page. The period is only for the numbers of
// the team, clients and leads. On a phone the work comes first and the chart last, so most cards have an order there
export function DashboardPage() {
  const { can } = usePermission();
  const canReadPosts = can("posts.read");
  const { period, range, periodProps } = usePeriod();

  // In the narrow column. Who has no cards about posts has them in the wide one, which would be almost empty
  const todos = (
    <div className="max-lg:order-1">
      <TodoList isOnDashboard />
    </div>
  );

  return (
    <PageLayout
      heading="Dashboard"
      description="See how the work is going, what happens today and what needs attention."
      actions={
        can("team.read") || can("clients.read") || can("leads.read") ? (
          <PeriodPicker {...periodProps} size="default" />
        ) : null
      }
    >
      <DashboardNumbers period={period} range={range} />
      <div className={DASHBOARD_COLUMNS_CLASS}>
        <div className={DASHBOARD_COLUMN_CLASS}>
          {canReadPosts ? (
            <div className="max-lg:order-last">
              <PostsOnTime />
            </div>
          ) : null}
          <div className="max-lg:order-first">
            <NeedsAttention />
          </div>
          {can("projects.read") && canReadPosts ? (
            <div className="max-lg:order-3">
              <ProjectsBehind />
            </div>
          ) : null}
          {canReadPosts ? null : todos}
        </div>
        <div className={DASHBOARD_COLUMN_CLASS}>
          <TodayCard />
          {canReadPosts ? todos : null}
          {can("productionPlans.read") ? (
            <div className="max-lg:order-2">
              <NextShoots />
            </div>
          ) : null}
        </div>
      </div>
    </PageLayout>
  );
}
