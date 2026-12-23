import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { POSTS_VIEW_OPTIONS } from "@/constants/posts/calendar";
import { ViewSwitch } from "@/components/shared/ViewSwitch";

// How to show the posts on the left, the month on the right. Late posts and changes are of all dates, without a month
export function PostsCalendarToolbar({ view, onViewChange, hasMonth, year, month, onMonthSelect }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <ViewSwitch
        label="View"
        items={POSTS_VIEW_OPTIONS}
        value={view}
        onChange={onViewChange}
      />
      {hasMonth ? (
        <PeriodPicker
          label="Month"
          value={{ mode: "month", year, month }}
          onChange={(chosen) => onMonthSelect(new Date(chosen.year, chosen.month - 1, 1))}
          presets={[]}
          hasDates={false}
        />
      ) : null}
    </div>
  );
}
