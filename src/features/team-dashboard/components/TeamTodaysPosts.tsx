import { TeamDashboardPostList } from "@/features/team-dashboard/components/TeamDashboardPostList";
import type { TeamTodaysPostsProps } from "@/features/team-dashboard/types/components";

export function TeamTodaysPosts({
  items,
  isLoading,
  error,
  updatingPostId,
  onStatusChange,
}: TeamTodaysPostsProps) {
  return (
    <TeamDashboardPostList
      title="Today's to be posted"
      items={items}
      isLoading={isLoading}
      error={error}
      emptyMessage="No posts to be posted today."
      updatingPostId={updatingPostId}
      onStatusChange={onStatusChange}
    />
  );
}
