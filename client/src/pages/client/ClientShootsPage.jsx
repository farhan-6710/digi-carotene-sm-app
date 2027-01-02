import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { CalendarPlus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { BookShootFormSheet } from "@/components/shoot-bookings/BookShootFormSheet";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { ShootsFilters } from "@/components/shoot-bookings/ShootsFilters";
import { ShootsTable } from "@/components/shoot-bookings/ShootsTable";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { SHOOT_BOOKING_STATUS_PARAM } from "@/constants/shoot-bookings/shootBookings";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { sortShootBookings } from "@/utils/shoot-bookings/shootBookingList";
import { isUpcomingShoot } from "@/utils/shoot-bookings/shootTimes";

const STATUS_VALUES = ["all", "booked", "completed", "cancelled"];

// The shoots of the signed-in client, who can book and cancel them
export function ClientShootsPage() {
  const { clientId } = useAuth();
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [statusChange, setStatusChange] = useState(null);

  // The status filter, kept in the address, and the search on plan and notes
  const [status, setStatus] = useUrlParam(SHOOT_BOOKING_STATUS_PARAM, "all", STATUS_VALUES);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch the shoots, and the plans to link a new shoot to. Without the plans, booking still works
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings });
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled: Boolean(clientId),
  });

  const shownBookings = (bookings.data ?? []).filter(
    (booking) =>
      (status === "all" || booking.status === status) &&
      matchesTableSearch(searchQuery, [booking.plan_name, booking.notes]),
  );

  return (
    <PageLayout
      heading="Shoots"
      description="Book a time for us to film or take photos. You can cancel a shoot before it starts."
      error={bookings.error?.message}
      onRetry={() => void bookings.refetch()}
      actions={
        <Button variant="accent" onClick={() => setIsBookOpen(true)} disabled={!clientId}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          Book a shoot
        </Button>
      }
      dialog={
        <>
          <AnimatePresence>
            {isBookOpen ? <BookShootFormSheet plans={plans.data ?? []} onClose={() => setIsBookOpen(false)} /> : null}
          </AnimatePresence>
          <ChangeShootStatusDialog change={statusChange} onClose={() => setStatusChange(null)} />
        </>
      }
    >
      {bookings.isLoadingError ? null : (
        <ShootsTable
          title="Your shoots"
          bookings={sortShootBookings(shownBookings)}
          isLoading={bookings.isPending}
          emptyPicture={bookings.data?.length ? "nothing-found" : "no-shoots"}
          emptyMessage={
            bookings.data?.length
              ? "No shoots match these filters."
              : "No shoots booked yet. Use Book a shoot to pick a time."
          }
          renderActions={(booking) => (
            <div className="flex justify-end">
              {isUpcomingShoot(booking) ? (
                <Button variant="outline" size="sm" onClick={() => setStatusChange({ booking, status: "cancelled" })}>
                  Cancel shoot
                </Button>
              ) : null}
            </div>
          )}
          filters={
            <ShootsFilters
              isLoading={bookings.isPending}
              status={status}
              onStatusChange={setStatus}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
            />
          }
        />
      )}
    </PageLayout>
  );
}
