import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { BookShootDialog } from "@/components/shoot-bookings/BookShootDialog";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { ShootBookingsFilters } from "@/components/shoot-bookings/ShootBookingsFilters";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useShootBookingFilters } from "@/hooks/shoot-bookings/useShootBookingFilters";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";

// The shoots of the signed-in client, who can book and cancel them
export function ClientShootBookingsPage() {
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
      heading="Shoot Bookings"
      description="Book a date and time for your next shoot. You choose when it starts and ends."
      error={bookings.error?.message}
      onRetry={() => void bookings.refetch()}
      actions={
        <Button onClick={() => setIsBookOpen(true)} disabled={!clientId}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          Book a shoot
        </Button>
      }
      dialog={
        <>
          <BookShootDialog plans={plans.data ?? []} open={isBookOpen} onOpenChange={setIsBookOpen} />
          <ChangeShootStatusDialog change={statusChange} onClose={() => setStatusChange(null)} />
        </>
      }
    >
      {bookings.isLoadingError ? null : (
        <ShootBookingsTable
          title="Your shoots"
          description="Upcoming shoots first. Cancel any upcoming shoot to free the slot."
          bookings={filters.filtered}
          isLoading={bookings.isPending}
          emptyMessage={
            bookings.data?.length
              ? "No shoots match these filters."
              : "No shoots booked yet. Use Book a shoot to pick a slot."
          }
          onStatusChange={setStatusChange}
          filters={
            <ShootBookingsFilters
              filters={filters}
              searchPlaceholder="Search plan or notes"
              isLoading={bookings.isPending}
            />
          }
        />
      )}
    </PageLayout>
  );
}
