import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { POSTS_VIEW_OPTIONS } from "@/constants/posts/calendar";
import { ViewSwitch } from "@/components/shared/ViewSwitch";

// Calendar / list switch on the left, month on the right.
export function PostsCalendarToolbar({ listView, onListViewChange, year, month, onMonthSelect }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <ViewSwitch
        label="View"
        items={POSTS_VIEW_OPTIONS}
        value={listView ? "list" : "calendar"}
        onChange={(view) => onListViewChange(view === "list")}
      />
      <PeriodPicker
        label="Month"
        value={{ mode: "month", year, month }}
        onChange={(chosen) => onMonthSelect(new Date(chosen.year, chosen.month - 1, 1))}
        presets={[]}
        hasDates={false}
      />
    </div>
  );
}
