import { EmptyCell } from "@/components/shared/EmptyCell";
import { PermissionLink } from "@/components/shared/PermissionLink";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { cn } from "@/lib/utils";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";
import { getShootStatus } from "@/utils/shoot-bookings/shootBookingListUtils";
import { formatDuration, formatShootTime } from "@/utils/shoot-bookings/shootClockUtils";

// One shoot in the list. isTeamView: with the client, and a link to the plan. actions: the buttons, or null
export function ShootBookingsTableRow({ booking, gridClass, isTeamView, canComplete, actions }) {
  return (
    <div className={cn("grid items-center gap-2 px-4 py-3 text-sm sm:gap-4 sm:px-5", gridClass)}>
      {isTeamView ? <p className="font-semibold wrap-anywhere">{booking.client_name || <EmptyCell />}</p> : null}
      <div>
        <p className={isTeamView ? undefined : "font-semibold"}>{formatShootDay(booking.shoot_date)}</p>
        {/* How far away it is only matters while the shoot is still open */}
        {booking.status === "booked" ? (
          <p className="text-xs font-normal text-muted-foreground">{daysAwayText(booking.shoot_date)}</p>
        ) : null}
      </div>
      <div>
        <p>{formatShootTime(booking)}</p>
        <p className="text-xs text-muted-foreground">{formatDuration(booking.start_time, booking.end_time)}</p>
      </div>
      <div>
        {!booking.plan_name && !booking.notes ? <EmptyCell /> : null}
        {booking.plan_name && isTeamView ? (
          <PermissionLink permission="productionPlans.read" to={buildProductionPlanDetailPath(booking.production_plan_id)}>
            {booking.plan_name}
          </PermissionLink>
        ) : (
          <p>{booking.plan_name}</p>
        )}
        {booking.notes ? <p className="text-xs whitespace-pre-line text-muted-foreground">{booking.notes}</p> : null}
      </div>
      <div>
        <StatusLabel {...getShootStatus(booking, canComplete)} />
      </div>
      {actions}
    </div>
  );
}
