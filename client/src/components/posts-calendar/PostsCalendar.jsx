import { PostsCalendarLegend } from "@/components/posts-calendar/PostsCalendarLegend";
import { PostsCalendarToolbar } from "@/components/posts-calendar/PostsCalendarToolbar";
import { PostsDayPanel } from "@/components/posts-calendar/PostsDayPanel";
import { PostsHoursView } from "@/components/posts-calendar/PostsHoursView";
import { PostsMonthView } from "@/components/posts-calendar/PostsMonthView";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { buildWeekDays, getCalendarTitle } from "@/utils/posts/calendarUtils";
import { groupPostsByDate } from "@/utils/posts/groupPostsByDate";
import { getMonthSummary } from "@/utils/posts/monthSummary";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The posts by month, week or day, with the chosen day beside it, or below it on a small screen.
// view: "month", "week" or "day"
export function PostsCalendar({ view, onViewChange, selectedDate, onSelectDate, posts, isLoading }) {
  const canCreate = usePermissions().can("posts.create");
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
        canCreate={canCreate}
      />
    );

  return (
    <div className="grid grid-cols-1 gap-4 xl:h-[max(32rem,calc(100dvh-20rem))] xl:grid-cols-[minmax(0,1.75fr)_minmax(20rem,1fr)]">
      <FadeIn
        as="section"
        className="flex min-h-0 min-w-0 flex-col overflow-hidden raised-card p-3 sm:h-160 sm:p-5 xl:h-auto"
      >
        <PostsCalendarToolbar view={view} onViewChange={onViewChange} selectedDate={selectedDate} onSelectDate={onSelectDate} />
        <TabFadeIn tab={getCalendarTitle(view, selectedDate)} className="flex min-h-0 flex-1 flex-col">
          {isLoading ? <LoadingSkeleton className="flex min-h-0 flex-1 flex-col">{postsView}</LoadingSkeleton> : postsView}
        </TabFadeIn>
        <PostsCalendarLegend />
        {view === "month" ? (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {isLoading ? "Loading the posts…" : getMonthSummary(selectedDate.getFullYear(), selectedDate.getMonth() + 1, postsByDate)}
          </p>
        ) : null}
      </FadeIn>
      <PostsDayPanel
        day={selectedDate}
        posts={postsByDate[serializeUrlDate(selectedDate)] ?? []}
        canCreate={canCreate}
        isLoading={isLoading}
      />
    </div>
  );
}
