import { TeamDashboardPostList } from "@/features/team-dashboard/components/TeamDashboardPostList";

export function TeamTodaysPosts({
  items,
  isLoading,
  error,
  updatingPostId,
  onStatusChange,
}) {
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
