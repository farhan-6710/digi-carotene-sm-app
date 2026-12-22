import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationsTable } from "@/components/notifications/NotificationsTable";
import { PendingApprovals } from "@/components/notifications/PendingApprovals";
import { buildTaskDetailPath, TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchNotifications, markNotificationRead } from "@/services/notifications/notificationsService";
import { fetchPendingApprovalsForReviewer } from "@/services/posts/postApprovalsService";
import {
  getApprovalNotificationIds,
  getPostDigestNotifications,
  getTaskNotifications,
} from "@/utils/notifications/notificationUtils";
import { showToast } from "@/utils/shared/showToast";

const getTaskPath = ({ related_id }) => (related_id ? buildTaskDetailPath(related_id) : TASKS_MANAGEMENT_PATH);

// Post approvals to review, and the unread notifications about tasks and posts
export function NotificationsPage() {
  const { teamMemberId, teamRole } = useAuth();
  const queryClient = useQueryClient();

  // Fetch the unread notifications using the notifications API
  const notifications = useQuery({ queryKey: QUERY_KEYS.NOTIFICATIONS_LIST, queryFn: fetchNotifications });

  // Fetch the pending approvals. Someone without a team member id or role reviews nothing
  const approvals = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_APPROVALS(teamMemberId, teamRole),
    queryFn: () => (teamMemberId && teamRole ? fetchPendingApprovalsForReviewer(teamMemberId, teamRole) : []),
  });

  // Dismiss a notification. It stays busy until the list is loaded again without it
  const dismissMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      showToast("success", "Notification dismissed.");
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS });
    },
    onError: (error) => showToast("error", error.message),
  });
  const dismissingId = dismissMutation.isPending ? dismissMutation.variables : null;

  // One dismiss at a time
  const dismiss = (notificationId) => {
    if (!dismissMutation.isPending) dismissMutation.mutate(notificationId);
  };

  const unread = notifications.data ?? [];

  return (
    <PageLayout
      heading="Notifications"
      description="Requests and alerts that need a response from your team."
      error={(notifications.error ?? approvals.error)?.message}
      onRetry={() => void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS })}
    >
      <div className="space-y-6">
        {approvals.isLoadingError ? null : (
          <PendingApprovals
            requests={approvals.data ?? []}
            isLoading={approvals.isPending}
            notificationIds={getApprovalNotificationIds(unread)}
            dismissingId={dismissingId}
            onDismiss={dismiss}
          />
        )}

        {notifications.isLoadingError ? null : (
          <>
            <NotificationsTable
              title="Tasks"
              description="Assignment alerts, dependency mentions, project oversight, and midnight high-priority digests."
              emptyMessage="No unread task notifications."
              notifications={getTaskNotifications(unread)}
              isLoading={notifications.isPending}
              getPath={getTaskPath}
              dismissingId={dismissingId}
              onDismiss={dismiss}
            />
            <NotificationsTable
              title="Post digest"
              description="Daily posting reminders sent with your midnight email."
              emptyMessage="No unread post digest notifications."
              notifications={getPostDigestNotifications(unread)}
              isLoading={notifications.isPending}
              dismissingId={dismissingId}
              onDismiss={dismiss}
            />
          </>
        )}
      </div>
    </PageLayout>
  );
}
