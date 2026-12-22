import { useMemo } from "react";
import { format, getDaysInMonth } from "date-fns";
import { useSearchParams } from "react-router";

import { PostsDaysListTableRow } from "@/components/posts/PostsDaysListTableRow";
import { postsDaysListDirectoryConfig } from "@/constants/posts/postsDaysListDirectory";
import { statusOptions } from "@/constants/posts/postsManagement";
import { buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { getDayLabel } from "@/utils/posts/calendarUtils";
import { isPostsListDayInRange } from "@/utils/posts/postsListDateRangeUtils";
import { PostsManagementStatusLegend } from "@/components/posts/PostsManagementStatusLegend";
import { DataTable } from "@/components/shared/DataTable";

function buildStatusMix(statuses) {
  if (statuses.length === 0) return [];

  const counts = new Map();
  for (const status of statuses) {
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }

  return statusOptions
    .filter((status) => (counts.get(status) ?? 0) > 0)
    .map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    }));
}

export function PostsDaysListTable({
  year,
  month,
  isLoading,
  listDateRange,
  getSlot,
}) {
  const [searchParams] = useSearchParams();
  const daysInMonth = getDaysInMonth(new Date(year, month - 1, 1));

  const days = useMemo(() => {
    const allDays = Array.from({ length: daysInMonth }, (_, index) => {
      const date = index + 1;
      const dayDate = new Date(year, month - 1, date);
      const slot = getSlot(year, month, date);
      const postCount = slot?.clients.length ?? 0;
      const statuses = (slot?.clients ?? []).map((client) => client.status);

      return {
        date,
        dateLabel: format(dayDate, "MMM d"),
        dayLabel: getDayLabel(year, month, date),
        postCount,
        statusMix: buildStatusMix(statuses),
        href: buildPostsDayPath(dayDate, searchParams),
      };
    });

    if (!listDateRange?.from) return allDays;

    return allDays.filter((day) =>
      isPostsListDayInRange(year, month, day.date, listDateRange),
    );
  }, [daysInMonth, getSlot, listDateRange, month, searchParams, year]);

  return (
    <DataTable
      title={postsDaysListDirectoryConfig.title}
      description={postsDaysListDirectoryConfig.description}
      gridClass={postsDaysListDirectoryConfig.gridClass}
      columns={postsDaysListDirectoryConfig.columns}
      emptyMessage={
        listDateRange?.from
          ? "No days in this date range."
          : postsDaysListDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={days.length === 0}
      count={days.length}
      headerAside={<PostsManagementStatusLegend />}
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
