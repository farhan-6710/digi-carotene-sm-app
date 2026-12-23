import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { PostApprovalRow } from "@/components/notifications/PostApprovalRow";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchNotifications } from "@/services/notifications/notificationsService";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";

const CARD_CLASS = "overflow-hidden rounded-xl border bg-card";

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
        <section aria-labelledby="waiting-approvals" className="space-y-3">
          <h2 id="waiting-approvals" className="section-title">
            Waiting for your approval
          </h2>
          <div className={CARD_CLASS}>
            <PagedList
              rows={approvals.data}
              renderRow={(request) => <PostApprovalRow key={request.id} request={request} />}
            />
          </div>
        </section>
      ) : null}

      {notifications.isLoadingError ? null : (
        <section aria-labelledby="all-notifications" className="space-y-3">
          <h2 id="all-notifications" className="section-title">
            Latest
          </h2>
          {notifications.isPending ? (
            <RowsSkeleton rows={5} className="rounded-xl border bg-card px-4 sm:px-5" />
          ) : notifications.data.length === 0 ? (
            <p className="rounded-xl border bg-card px-4 py-6 text-muted-foreground sm:px-5">
              No notifications yet. You hear here about new tasks, reviews and leads.
            </p>
          ) : (
            <div className={CARD_CLASS}>
              <PagedList
                rows={notifications.data}
                renderRow={(notification) => <NotificationRow key={notification.id} notification={notification} />}
              />
            </div>
          )}
        </section>
      )}
    </PageLayout>
  );
}
