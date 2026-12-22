import { useState } from "react";

import { PostApprovalRejectDialog } from "@/components/posts/PostApprovalRejectDialog";
import { PostApprovalsTable } from "@/components/posts/PostApprovalsTable";
import { PostDigestNotificationsTable } from "@/components/notifications/PostDigestNotificationsTable";
import { TaskNotificationsTable } from "@/components/notifications/TaskNotificationsTable";
import { useNotificationsInbox } from "@/hooks/notifications/useNotificationsInbox";
import { useAuth } from "@/hooks/auth/useAuth";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageLayout } from "@/components/layout/PageLayout";

export function NotificationsPage() {
  const { teamMemberId, teamRole } = useAuth();
  const [rejectingRequest, setRejectingRequest] = useState(null);

  const {
    digestNotifications,
    taskNotifications,
    approvalRequests,
    notificationIdByRequestId,
    isLoading,
    error,
    isReviewingId,
    dismissingId,
    dismissNotification,
    dismissApprovalByRequestId,
    approveRequest,
    rejectRequest,
  } = useNotificationsInbox({ teamMemberId, teamRole });

  const handleRejectConfirm = async (reason) => {
    if (!rejectingRequest) {
      return;
    }

    const rejected = await rejectRequest(rejectingRequest.id, reason);
    if (rejected) {
      setRejectingRequest(null);
    }
  };

  return (
    <PageLayout
      heading="Notifications"
      description="Requests and alerts that need a response from your team."
    >
      {error ? <ErrorBanner message={error} /> : null}

      <div className="space-y-6">
        {error && approvalRequests.length === 0 ? null : (
          <PostApprovalsTable
            requests={approvalRequests}
            isLoading={isLoading}
            isReviewingId={isReviewingId}
            dismissingId={dismissingId}
            notificationIdByRequestId={notificationIdByRequestId}
            onApprove={(requestId) => void approveRequest(requestId)}
            onReject={(requestId) => {
              const request =
                approvalRequests.find((entry) => entry.id === requestId) ?? null;
              setRejectingRequest(request);
            }}
            onDismiss={(requestId) => void dismissApprovalByRequestId(requestId)}
          />
        )}

        {error && taskNotifications.length === 0 ? null : (
          <TaskNotificationsTable
            notifications={taskNotifications}
            isLoading={isLoading}
            dismissingId={dismissingId}
            onDismiss={(notificationId) =>
              void dismissNotification(notificationId)
            }
          />
        )}

        {error && digestNotifications.length === 0 ? null : (
          <PostDigestNotificationsTable
            notifications={digestNotifications}
            isLoading={isLoading}
            dismissingId={dismissingId}
            onDismiss={(notificationId) =>
              void dismissNotification(notificationId)
            }
          />
        )}
      </div>

      <PostApprovalRejectDialog
        open={rejectingRequest !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRejectingRequest(null);
          }
        }}
        request={rejectingRequest}
        isSubmitting={isReviewingId === rejectingRequest?.id}
        onConfirm={(reason) => void handleRejectConfirm(reason)}
      />
    </PageLayout>
  );
}
