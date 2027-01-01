import { Camera } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { CardLink } from "@/components/shared/CardLink";
import { buildClientProductionPlanDetailPath, CLIENT_SHOOTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";
import { sortShootBookings } from "@/utils/shoot-bookings/shootBookingList";
import { formatShootTime, isUpcomingShoot } from "@/utils/shoot-bookings/shootTimes";

// One booked shoot: the day, the time and its plan
function renderShoot(booking) {
  return (
    <li key={booking.id} className="py-2.5 wrap-anywhere">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{formatShootDay(booking.shoot_date)}</span>
        <span className="text-xs text-muted-foreground">{daysAwayText(booking.shoot_date)}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        {formatShootTime(booking)}
        {booking.plan_name ? (
          <>
            {" · "}
            <Link
              to={buildClientProductionPlanDetailPath(booking.production_plan_id)}
              className="text-primary hover:underline"
            >
              {booking.plan_name}
            </Link>
          </>
        ) : null}
      </p>
    </li>
  );
}

// The booked shoots of the client on Home, the next one first
export function ClientNextShoots({ bookings }) {
  return (
    <DashboardCard
      icon={Camera}
      title="Next shoots"
      link={<CardLink to={CLIENT_SHOOTS_PATH}>All shoots</CardLink>}
      parts={[{ name: "shoots", query: bookings }]}
      rows={sortShootBookings((bookings.data ?? []).filter((booking) => isUpcomingShoot(booking)))}
      renderRow={renderShoot}
      emptyPicture="no-shoots"
      empty="No shoot is booked. Open All shoots to book one."
    />
  );
}
