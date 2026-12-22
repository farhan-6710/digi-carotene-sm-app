import { Link } from "react-router";
import { Plus } from "lucide-react";

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PostsCalendarToolbar } from "@/components/posts/PostsCalendarToolbar";
import { PostsDaysListTable } from "@/components/posts/PostsDaysListTable";
import { PostsManagementFiltersBar } from "@/components/posts/PostsManagementFiltersBar";
import { PostsManagementWeeksTable } from "@/components/posts/PostsManagementWeeksTable";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { statusColors, statusText } from "@/constants/posts/postsManagement";
import { usePostsManagementPage } from "@/hooks/posts/usePostsManagementPage";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";

export function PostsManagementPage() {
  const { can } = usePermissions();
  const { listView, setListView, filters, listDateRange, calendar, isLoading, error, projects, getSlot, goToDay, goToPost } =
    usePostsManagementPage();
  const { year, month } = calendar;

  const weeksTable = (
    <PostsManagementWeeksTable
      year={year}
      month={month}
      weeks={calendar.calendarWeeks}
      selectedDate={calendar.selectedDate}
      getSlot={getSlot}
      onOpenDay={goToDay}
      onOpenPost={goToPost}
      statusColors={statusColors}
      statusText={statusText}
    />
  );

  return (
    <PageContent>
      <PageHeader
        heading="Postings Calendar"
        description="Browse the content calendar by month. Open any day to review its posts, or open a post for full details."
        actions={
          can("posts.create") ? (
            <Button asChild>
              <Link to={buildAddPostsPath({ date: new Date() })}>
                <Plus aria-hidden="true" />
                Add Post
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-3">
        <PostsCalendarToolbar
          listView={listView}
          onListViewChange={setListView}
          year={year}
          month={month}
          onMonthSelect={calendar.selectDate}
        />

        <PostsManagementFiltersBar
          projects={projects}
          selectedClientIds={filters.selectedClientIds}
          selectedProjectIds={filters.selectedProjectIds}
          statusFilter={filters.statusFilter}
          onClientChange={filters.setSelectedClientIds}
          onProjectChange={filters.setSelectedProjectIds}
          onStatusChange={filters.setStatusFilter}
          listView={listView}
          listDateRange={listDateRange}
        />
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {listView ? (
        <PostsDaysListTable
          year={year}
          month={month}
          isLoading={isLoading}
          listDateRange={listDateRange.appliedRange}
          getSlot={getSlot}
        />
      ) : isLoading ? (
        <LoadingSkeleton>{weeksTable}</LoadingSkeleton>
      ) : (
        weeksTable
      )}
    </PageContent>
  );
}
