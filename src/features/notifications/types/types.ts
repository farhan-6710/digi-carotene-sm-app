import type { PostApprovalRequest } from "@/features/post-approvals/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import type {
  NOTIFICATION_STATUSES,
  NOTIFICATION_TYPES,
} from "@/features/notifications/constants/notificationTypes";

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

export type AppNotification = {
  id: string;
  recipient_team_member_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  status: NotificationStatus;
  related_id: string | null;
  created_at: string;
  read_at: string | null;
};

export type CreateNotificationInput = {
  recipientTeamMemberId: string;
  notificationType: NotificationType;
  title: string;
  message: string;
  relatedId?: string | null;
};

/** Everything the notifications page shows. */
export type NotificationsInbox = {
  digestNotifications: AppNotification[];
  taskNotifications: AppNotification[];
  approvalRequests: PostApprovalRequest[];
  /** Approval request id → its unread notification id (for the dismiss button). */
  notificationIdByRequestId: Record<string, string>;
};

export type UseNotificationsInboxOptions = {
  teamMemberId: string | null;
  teamRole: TeamMemberRole | null;
};

export type UseNotificationActionsOptions = {
  teamMemberId: string | null;
  reload: () => Promise<void>;
};
