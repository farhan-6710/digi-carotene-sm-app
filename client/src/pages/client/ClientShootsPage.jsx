import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { CalendarPlus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { BookShootFormSheet } from "@/components/shoot-bookings/BookShootFormSheet";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { ShootBookingsFilters } from "@/components/shoot-bookings/ShootBookingsFilters";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useShootBookingFilters } from "@/hooks/shoot-bookings/useShootBookingFilters";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { isUpcomingShoot } from "@/utils/shoot-bookings/shootClockUtils";

// The shoots of the signed-in client, who can book and cancel them
export function ClientShootsPage() {
  const { clientId } = useAuth();
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [statusChange, setStatusChange] = useState(null);

  // Fetch the shoots, and the plans to link a new shoot to. Without the plans, booking still works
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings });
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const filters = useShootBookingFilters(bookings.data ?? []);

  return (
    <PageLayout
      heading="Shoots"
      description="When we come to film or take photos. Book a free time here, or cancel a shoot before it starts."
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
        <ShootBookingsTable
          title="Your shoots"
          bookings={filters.filtered}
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
          filters={<ShootBookingsFilters filters={filters} isLoading={bookings.isPending} />}
        />
      )}
    </PageLayout>
  );
}
