import { POSTS_VIEW_OPTIONS } from "@/features/posts-management/constants/calendar";
import type { PostsCalendarToolbarProps } from "@/features/posts-management/types/postCalendar";
import { MonthSelector } from "@/shared/components/MonthSelector";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Calendar / list switch on the left, month on the right. */
export function PostsCalendarToolbar({ listView, onListViewChange, year, month, onMonthSelect }: PostsCalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <SegmentedControl
        label="View"
        items={POSTS_VIEW_OPTIONS}
        value={listView ? "list" : "calendar"}
        onChange={(view) => onListViewChange(view === "list")}
      />
      <MonthSelector year={year} month={month} onSelect={onMonthSelect} className="w-auto" />
    </div>
  );
}
