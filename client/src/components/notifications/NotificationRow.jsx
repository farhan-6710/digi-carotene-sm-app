import { format } from "date-fns";
import { X } from "lucide-react";

import { DataTableRow } from "@/components/shared/DataTableRow";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { NOTIFICATIONS_TABLE_GRID_CLASS } from "@/constants/notifications/notificationsTable";
import { cn } from "@/lib/utils";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// One notification with its dismiss button. With `to`, a click on the row opens that page
export function NotificationRow({ notification, to, isDismissing, onDismiss }) {
  const Row = to ? DataTableRow : "div";

  return (
    <Row {...(to && { to })} className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", NOTIFICATIONS_TABLE_GRID_CLASS)}>
      <p className="min-w-0 truncate text-sm font-medium text-foreground">{notification.title}</p>
      <p className="min-w-0 truncate text-sm text-muted-foreground">{notification.message}</p>
      <p className="text-sm text-muted-foreground">{format(new Date(notification.created_at), "MMM d, yyyy")}</p>
      <div className="flex items-center justify-end">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={isDismissing}
          aria-label="Dismiss notification"
          onClick={(event) => {
            stopRowClick(event);
            onDismiss(notification.id);
          }}
        >
          {isDismissing ? <LoadingSpinner size="sm" className="text-current" /> : <X className="size-4" />}
        </Button>
      </div>
    </Row>
  );
}
