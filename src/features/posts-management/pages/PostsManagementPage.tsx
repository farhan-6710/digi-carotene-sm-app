import { Link } from "react-router";
import { Plus } from "lucide-react";

import { PostsCalendarToolbar } from "@/features/posts-management/components/PostsCalendarToolbar";
import { PostsDaysListTable } from "@/features/posts-management/components/PostsDaysListTable";
import { PostsManagementFiltersBar } from "@/features/posts-management/components/PostsManagementFiltersBar";
import { PostsManagementWeeksTable } from "@/features/posts-management/components/PostsManagementWeeksTable";
import { buildAddPostsPath } from "@/features/posts-management/constants/routes";
import { statusColors, statusText } from "@/features/posts-management/constants/postsManagement";
import { usePostsManagementPage } from "@/features/posts-management/hooks/usePostsManagementPage";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { PageContent } from "@/shared/components/PageContent";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/ui/button";

export function PostsManagementPage() {
  const { can } = usePermissions();
  const { listView, setListView, filters, listDateRange, calendar, isLoading, error, projects, getSlot, goToDay, goToPost } =
    usePostsManagementPage();
  const { year, month } = calendar;

  return (
    <PageContent>
      <PageHeader
        heading="Postings Calendar"
        description="Browse the content calendar by month. Open any day to review its posts, or open a post for full details."
        actions={
          can("posts.create") ? (
            <Button asChild className="gap-2 rounded-full px-5 shadow-sm">
              <Link to={buildAddPostsPath({ date: new Date() })}>
                <Plus className="size-4" />
                Add Post
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-4">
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

      {isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-card">
          <LoadingSpinner />
        </div>
      ) : listView ? (
        <PostsDaysListTable
          year={year}
          month={month}
          isLoading={isLoading}
          listDateRange={listDateRange.appliedRange}
          getSlot={getSlot}
        />
      ) : (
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
      )}
    </PageContent>
  );
}
