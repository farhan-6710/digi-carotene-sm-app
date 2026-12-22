import { NotificationRow } from "@/components/notifications/NotificationRow";
import { DataTable } from "@/components/shared/DataTable";
import { NOTIFICATIONS_TABLE_COLUMNS, NOTIFICATIONS_TABLE_GRID_CLASS } from "@/constants/notifications/notificationsTable";

// A table of unread notifications. getPath gives the page a row opens; without it, rows are plain text
export function NotificationsTable({
  title,
  description,
  emptyMessage,
  notifications,
  isLoading,
  getPath,
  dismissingId,
  onDismiss,
}) {
  return (
    <DataTable
      title={title}
      description={description}
      gridClass={NOTIFICATIONS_TABLE_GRID_CLASS}
      columns={NOTIFICATIONS_TABLE_COLUMNS}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={notifications.length === 0}
    >
      {notifications.map((notification) => (
        <NotificationRow
          key={notification.id}
          notification={notification}
          to={getPath?.(notification)}
          isDismissing={dismissingId === notification.id}
          onDismiss={onDismiss}
        />
      ))}
    </DataTable>
  );
}
