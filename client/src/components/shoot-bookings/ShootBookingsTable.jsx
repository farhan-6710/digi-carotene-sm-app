import { ShootBookingActions } from "@/components/shoot-bookings/ShootBookingActions";
import { ShootBookingStatusBadge } from "@/components/shoot-bookings/ShootBookingStatusBadge";
import {
  SHOOT_BOOKINGS_TABLE,
  TEAM_SHOOT_BOOKINGS_TABLE,
} from "@/constants/shoot-bookings/shootBookings";
import {
  formatDuration,
  formatShootDate,
  formatShootTime,
  hasShootStarted,
} from "@/utils/shoot-bookings/shootClockUtils";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

// The list of shoots with their buttons. showClient: with the client of each shoot, for the team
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
}) {
  const table = showClient ? TEAM_SHOOT_BOOKINGS_TABLE : SHOOT_BOOKINGS_TABLE;

  return (
    <DataTable
      title={title}
      description={description}
      gridClass={table.gridClass}
      columns={table.columns}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={bookings.length === 0}
      actions={filters}
    >
      {bookings.map((booking) => {
        const started = hasShootStarted(booking.shoot_date, booking.start_time);
        return (
          <div
            key={booking.id}
            className={cn("grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4", table.gridClass)}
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
              {formatShootTime(booking)}
            </p>
            {showClient ? null : (
              <p className="text-sm text-muted-foreground">
                {formatDuration(booking.start_time, booking.end_time)}
              </p>
            )}
            <p className="truncate text-sm text-muted-foreground">
              {booking.plan_name ?? "—"}
            </p>
            <div>
              <ShootBookingStatusBadge status={booking.status} />
            </div>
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
    </DataTable>
  );
}
