import { format, getDaysInMonth } from "date-fns";
import { useSearchParams } from "react-router";

import { PostsDaysListTableRow } from "@/components/posts/PostsDaysListTableRow";
import { POSTS_DAYS_LIST_TABLE } from "@/constants/posts/postsDaysListTable";
import { statusOptions } from "@/constants/posts/postsManagement";
import { buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { getDayLabel } from "@/utils/posts/calendarUtils";
import { isPostsListDayInRange } from "@/utils/posts/postsListDateRangeUtils";
import { PostStatusLegend } from "@/components/posts/PostStatusLegend";
import { DataTable } from "@/components/shared/DataTable";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// How many posts have each status, in the order of the workflow
function countStatuses(posts) {
  return statusOptions
    .map((status) => ({ status, count: posts.filter((post) => post.status === status).length }))
    .filter(({ count }) => count > 0);
}

// Every day of the month as a row, with its number of posts. listRange: only the days in it
export function PostsDaysListTable({ year, month, isLoading, listRange, postsByDate }) {
  const [searchParams] = useSearchParams();
  const dates = Array.from({ length: getDaysInMonth(new Date(year, month - 1, 1)) }, (_, index) => index + 1);

  const days = dates
    .filter((date) => isPostsListDayInRange(year, month, date, listRange))
    .map((date) => {
      const day = new Date(year, month - 1, date);
      const posts = postsByDate[serializeUrlDate(day)] ?? [];
      return {
        date,
        dateLabel: format(day, "MMM d"),
        dayLabel: getDayLabel(year, month, date),
        postCount: posts.length,
        statusMix: countStatuses(posts),
        href: buildPostsDayPath(day, searchParams),
      };
    });

  return (
    <DataTable
      title={POSTS_DAYS_LIST_TABLE.title}
      description={POSTS_DAYS_LIST_TABLE.description}
      gridClass={POSTS_DAYS_LIST_TABLE.gridClass}
      columns={POSTS_DAYS_LIST_TABLE.columns}
      emptyMessage={
        listRange
          ? "No days in this date range."
          : POSTS_DAYS_LIST_TABLE.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={days.length === 0}
      count={days.length}
      headerAside={<PostStatusLegend />}
    >
      {days.map((day) => (
        <PostsDaysListTableRow
          key={day.date}
          dateLabel={day.dateLabel}
          dayLabel={day.dayLabel}
          postCount={day.postCount}
          statusMix={day.statusMix}
          href={day.href}
        />
      ))}
    </DataTable>
  );
}
