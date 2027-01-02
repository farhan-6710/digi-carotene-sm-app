import { PostsCalendarToolbar } from "@/components/posts-calendar/PostsCalendarToolbar";
import { PostsDayPanel } from "@/components/posts-calendar/PostsDayPanel";
import { PostsHoursView } from "@/components/posts-calendar/PostsHoursView";
import { PostsMonthView } from "@/components/posts-calendar/PostsMonthView";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { statusLabels, statusOptions } from "@/constants/posts/postChoices";
import { LATE_COLOR, POST_COLORS } from "@/utils/posts/postColor";
import { buildWeekDays, getCalendarTitle, getMonthSummary, groupPostsByDate } from "@/utils/posts/postsCalendar";
import { toIsoDay } from "@/utils/shared/isoDay";

const COLORS = [
  ...statusOptions.map((status) => ({ label: statusLabels[status], color: POST_COLORS[status] })),
  { label: "Late", color: LATE_COLOR },
];

// What each colour in the calendar means
function PostsCalendarLegend() {
  return (
    <ul aria-label="Colours" className="mt-3 flex shrink-0 flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {COLORS.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </li>
      ))}
    </ul>
  );
}

// The posts by month, week or day, with the chosen day beside it, or below it on a small screen.
// view: "month", "week" or "day"
export function PostsCalendar({ view, onViewChange, selectedDate, onSelectDate, posts, isLoading }) {
  const postsByDate = groupPostsByDate(posts);

  const postsView =
    view === "month" ? (
      <PostsMonthView selectedDate={selectedDate} onSelectDate={onSelectDate} postsByDate={postsByDate} />
    ) : (
      <PostsHoursView
        key={view}
        days={view === "week" ? buildWeekDays(selectedDate) : [selectedDate]}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        postsByDate={postsByDate}
      />
    );

  return (
    <div className="grid grid-cols-1 gap-4 xl:h-[max(32rem,calc(100dvh-20rem))] xl:grid-cols-[minmax(0,1.75fr)_minmax(20rem,1fr)]">
      <FadeIn
        as="section"
        className="flex min-h-0 min-w-0 flex-col overflow-hidden card-surface p-3 sm:h-160 sm:p-5 xl:h-auto"
      >
        <PostsCalendarToolbar view={view} onViewChange={onViewChange} selectedDate={selectedDate} onSelectDate={onSelectDate} />
        <FadeInOnChange tab={getCalendarTitle(view, selectedDate)} className="flex min-h-0 flex-1 flex-col">
          {isLoading ? <LoadingSkeleton className="flex min-h-0 flex-1 flex-col">{postsView}</LoadingSkeleton> : postsView}
        </FadeInOnChange>
        <PostsCalendarLegend />
        {view === "month" ? (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {isLoading ? "Loading the posts…" : getMonthSummary(selectedDate.getFullYear(), selectedDate.getMonth() + 1, postsByDate)}
          </p>
        ) : null}
      </FadeIn>
      <PostsDayPanel day={selectedDate} posts={postsByDate[toIsoDay(selectedDate)] ?? []} isLoading={isLoading} />
    </div>
  );
}
