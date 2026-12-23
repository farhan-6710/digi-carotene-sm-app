import { useSearchParams } from "react-router";

import { PostsCalendar } from "@/components/posts/PostsCalendar";
import { PostsPhoneCalendar } from "@/components/posts/PostsPhoneCalendar";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { buildMonthWeeks } from "@/utils/posts/calendarUtils";
import { groupPostsByDate } from "@/utils/posts/groupPostsByDate";
import { getMonthSummary } from "@/utils/posts/monthSummary";

// The card with the calendar of a month and its numbers. A phone gets a calendar of its own
export function PostsMonth({ year, month, selectedDate, onSelectDate, posts, isLoading }) {
  const [searchParams] = useSearchParams();
  const canCreate = usePermissions().can("posts.create");
  const weeks = buildMonthWeeks(year, month);
  const postsByDate = groupPostsByDate(posts);
  const getDayPath = (day) => buildPostsDayPath(day, searchParams);

  const card = (
    <section className="overflow-hidden rounded-xl border bg-card">
      <h2 className="border-b px-4 py-3 font-normal sm:px-5">{getMonthSummary(year, month, postsByDate)}</h2>
      <div className="hidden md:block">
        <PostsCalendar weeks={weeks} postsByDate={postsByDate} getDayPath={getDayPath} canCreate={canCreate} />
      </div>
      <div className="md:hidden">
        <PostsPhoneCalendar
          weeks={weeks}
          postsByDate={postsByDate}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          dayPath={getDayPath(selectedDate)}
          canCreate={canCreate}
        />
      </div>
    </section>
  );

  return isLoading ? <LoadingSkeleton>{card}</LoadingSkeleton> : card;
}
