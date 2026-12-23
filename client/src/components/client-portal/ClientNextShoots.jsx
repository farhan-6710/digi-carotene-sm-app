import { Camera } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { buildClientProductionPlanDetailPath, CLIENT_SHOOTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";
import { groupShootBookings } from "@/utils/shoot-bookings/shootBookingListUtils";
import { formatShootTime } from "@/utils/shoot-bookings/shootClockUtils";

// One booked shoot: the day, the time and its plan
function renderShoot(booking) {
  return (
    <li key={booking.id} className="py-3">
      <p className="flex flex-wrap justify-between gap-x-3">
        <span className="font-semibold">{formatShootDay(booking.shoot_date)}</span>
        <span className="text-muted-foreground">{daysAwayText(booking.shoot_date)}</span>
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{formatShootTime(booking)}</p>
      {booking.plan_name ? (
        <Link
          to={buildClientProductionPlanDetailPath(booking.production_plan_id)}
          className="mt-0.5 inline-block text-xs text-primary wrap-anywhere hover:underline"
        >
          {booking.plan_name}
        </Link>
      ) : null}
    </li>
  );
}

// The booked shoots of the client on Home, the next one first
export function ClientNextShoots({ bookings }) {
  return (
    <DashboardCard
      icon={Camera}
      title="Next shoots"
      link={<DashboardCardLink to={CLIENT_SHOOTS_PATH}>All shoots</DashboardCardLink>}
      parts={[{ name: "shoots", query: bookings }]}
      rows={groupShootBookings(bookings.data ?? []).booked}
      renderRow={renderShoot}
      emptyPicture="no-shoots"
      empty="No shoot is booked. Open All shoots to book one."
    />
  );
}
