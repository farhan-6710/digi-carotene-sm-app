import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { buildPostDetailPath, buildPostsDayPath } from "@/features/posts-management/constants/routes";
import { usePostsCalendarSelection } from "@/features/posts-management/hooks/usePostsCalendarSelection";
import { usePostsFilterParams } from "@/features/posts-management/hooks/usePostsFilterParams";
import { usePostsListDateRange } from "@/features/posts-management/hooks/usePostsListDateRange";
import { usePostsManagement } from "@/features/posts-management/hooks/usePostsManagement";

/** Calendar month, filters, list/calendar view and navigation for the posts calendar page. */
export function usePostsManagementPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [listView, setListView] = useState(false);
  const filters = usePostsFilterParams();
  const listDateRange = usePostsListDateRange();
  const calendar = usePostsCalendarSelection();
  const { isLoading, error, projects, getSlot } = usePostsManagement(
    calendar.year,
    calendar.month,
    filters.selectedClientIds,
    filters.selectedProjectIds,
    filters.statusFilter,
  );

  const goToDay = (year: number, month: number, date: number) => {
    const target = new Date(year, month - 1, date);
    calendar.selectDate(target);
    navigate(buildPostsDayPath(target, searchParams));
  };

  return {
    listView,
    setListView,
    filters,
    listDateRange,
    calendar,
    isLoading,
    error,
    projects,
    getSlot,
    goToDay,
    goToPost: (postId: string) => navigate(buildPostDetailPath(postId)),
  };
}
