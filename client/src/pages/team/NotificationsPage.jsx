import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { PostApprovalRow } from "@/components/notifications/PostApprovalRow";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchNotifications } from "@/services/notifications/notificationsService";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";

const CARD_CLASS = "overflow-hidden raised-card";

// The posts that wait for this member's approval, then all notifications, the newest first
export function NotificationsPage() {
  const queryClient = useQueryClient();

  // Fetch the notifications, and the posts that wait for this member's approval
  const notifications = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_LIST,
    queryFn: fetchNotifications,
    refetchOnWindowFocus: true,
  });
  const approvals = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_APPROVALS,
    queryFn: fetchPostApprovals,
    refetchOnWindowFocus: true,
  });

  return (
    <PageLayout
      heading="Notifications"
      description="What is new for you. Open one to see what it is about."
      error={(notifications.error ?? approvals.error)?.message}
      onRetry={() => void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS })}
    >
      {approvals.data?.length > 0 ? (
        <FadeIn as="section" aria-labelledby="waiting-approvals" className="space-y-3">
          <h2 id="waiting-approvals" className="section-title">
            Waiting for your approval
          </h2>
          <div className={CARD_CLASS}>
            <PagedList
              className="divide-y px-4 sm:px-5"
              rows={approvals.data}
              renderRow={(request) => <PostApprovalRow key={request.id} request={request} />}
            />
          </div>
        </FadeIn>
      ) : null}

      {notifications.isLoadingError ? null : (
        <FadeIn as="section" aria-labelledby="all-notifications" className="space-y-3">
          <h2 id="all-notifications" className="section-title">
            Latest
          </h2>
          {notifications.isPending ? (
            <RowsSkeleton rows={5} className="raised-card px-4 sm:px-5" />
          ) : notifications.data.length === 0 ? (
            <div className="raised-card">
              <DataTableEmpty
                picture="all-caught-up"
                message="No notifications yet. You hear here about new tasks, reviews and leads."
              />
            </div>
          ) : (
            <div className={CARD_CLASS}>
              <PagedList
                rows={notifications.data}
                renderRow={(notification) => <NotificationRow key={notification.id} notification={notification} />}
              />
            </div>
          )}
        </FadeIn>
      )}
    </PageLayout>
  );
}
