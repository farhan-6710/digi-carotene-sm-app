import { ShootBookingActions } from "@/features/shoot-bookings/components/ShootBookingActions";
import { ShootBookingStatusBadge } from "@/features/shoot-bookings/components/ShootBookingStatusBadge";
import {
  shootBookingsDirectoryConfig,
  teamShootBookingsDirectoryConfig,
} from "@/features/shoot-bookings/constants/shootBookings";
import type { ShootBookingsTableProps } from "@/features/shoot-bookings/types/components";
import {
  formatClock,
  formatDuration,
  formatShootDate,
  hasShootStarted,
} from "@/features/shoot-bookings/utils/shootClockUtils";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { cn } from "@/shared/lib/utils";

export function ShootBookingsTable({
  title,
  description,
  bookings,
  isLoading,
  emptyMessage,
  showClient = false,
  canComplete = false,
  canCancel = true,
  onEdit,
  onDelete,
  onStatusChange,
  filters,
}: ShootBookingsTableProps) {
  const config = showClient ? teamShootBookingsDirectoryConfig : shootBookingsDirectoryConfig;

  return (
    <DirectoryTable
      title={title}
      description={description}
      gridClass={config.gridClass}
      columns={[...config.columns]}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={bookings.length === 0}
      headerAside={filters}
    >
      {bookings.map((booking) => {
        const started = hasShootStarted(booking.shoot_date, booking.start_time);
        return (
          <div
            key={booking.id}
            className={cn("grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4", config.gridClass)}
          >
            {showClient ? (
              <p className="truncate text-sm font-medium text-foreground">
                {booking.client_name || "—"}
              </p>
            ) : null}
            <div className="min-w-0">
              <p className={cn("text-sm", showClient ? "text-muted-foreground" : "font-medium text-foreground")}>
                {formatShootDate(booking.shoot_date)}
              </p>
              {booking.notes ? (
                <p className="truncate text-xs text-muted-foreground" title={booking.notes}>
                  {booking.notes}
                </p>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {formatClock(booking.start_time)} – {formatClock(booking.end_time)}
            </p>
            {showClient ? null : (
              <p className="text-sm text-muted-foreground">
                {formatDuration(booking.start_time, booking.end_time)}
              </p>
            )}
            <p className="truncate text-sm text-muted-foreground">
              {booking.plan_name ?? "—"}
            </p>
            <ShootBookingStatusBadge status={booking.status} />
            <ShootBookingActions
              booking={booking}
              hasStarted={started}
              canComplete={canComplete}
              canCancel={canCancel}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          </div>
        );
      })}
    </DirectoryTable>
  );
}
