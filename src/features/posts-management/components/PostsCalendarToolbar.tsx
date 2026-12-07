import { PostsCalendarViewToggle } from "@/features/posts-management/components/PostsCalendarViewToggle";
import { PostsManagementStatusLegend } from "@/features/posts-management/components/PostsManagementStatusLegend";
import type { PostsCalendarToolbarProps } from "@/features/posts-management/types/postCalendar";
import { MonthSelector } from "@/shared/components/MonthSelector";

/** Calendar / list toggle, month picker and the status colour legend. */
export function PostsCalendarToolbar({ listView, onListViewChange, year, month, onMonthSelect }: PostsCalendarToolbarProps) {
  return (
    <div className="flex flex-col gap-3 text-xs text-muted-foreground">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <PostsCalendarViewToggle
          listView={listView}
          onListViewChange={onListViewChange}
        />
        <MonthSelector
          year={year}
          month={month}
          onSelect={onMonthSelect}
          className="w-full sm:w-auto"
        />
      </div>
      <div className="max-h-20 overflow-y-auto sm:max-h-none">
        <PostsManagementStatusLegend />
      </div>
    </div>
  );
}
