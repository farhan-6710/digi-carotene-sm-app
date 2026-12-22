import { POSTS_VIEW_OPTIONS } from "@/constants/posts/calendar";
import { MonthSelector } from "@/components/shared/MonthSelector";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

/** Calendar / list switch on the left, month on the right. */
export function PostsCalendarToolbar({ listView, onListViewChange, year, month, onMonthSelect }) {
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
