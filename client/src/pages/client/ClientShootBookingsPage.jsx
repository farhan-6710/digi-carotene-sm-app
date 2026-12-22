import { useMemo } from "react";
import { CalendarPlus } from "lucide-react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useClientPortal } from "@/hooks/client-portal/useClientPortal";
import { ShootBookingStatusFilter } from "@/components/shoot-bookings/ShootBookingStatusFilter";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { ShootSlotDialog } from "@/components/shoot-bookings/ShootSlotDialog";
import { ShootStatusConfirmModal } from "@/components/shoot-bookings/ShootStatusConfirmModal";
import { useShootBookingFilters } from "@/hooks/shoot-bookings/useShootBookingFilters";
import { useShootBookingsQuery } from "@/hooks/shoot-bookings/useShootBookingsQuery";
import { useShootSlotDialog } from "@/hooks/shoot-bookings/useShootSlotDialog";
import { useShootStatusChange } from "@/hooks/shoot-bookings/useShootStatusChange";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

export function ClientShootBookingsPage() {
  const { clientId } = useAuth();
  const { productionPlans } = useClientPortal();
  const { bookings, isLoading, error, reload } = useShootBookingsQuery(clientId);
  const filters = useShootBookingFilters(bookings);
  const dialog = useShootSlotDialog(clientId, reload);
  const statusChange = useShootStatusChange(reload);
  const planOptions = useMemo(
    () => productionPlans.map((plan) => ({ value: plan.id, label: plan.plan_name })),
    [productionPlans],
  );

  return (
    <PageLayout
      heading="Shoot Bookings"
      description="Book a date and time for your next shoot. You choose when it starts and ends."
      error={error && !isLoading ? error : null}
      actions={
        <Button
          onClick={dialog.openDialog}
          disabled={!clientId}
        >
          <CalendarPlus className="size-4" aria-hidden="true" />
          Book a shoot
        </Button>
      }
      dialog={
        <>
          <ShootSlotDialog
            open={dialog.open}
            onOpenChange={dialog.setOpen}
            values={dialog.values}
            onFieldChange={dialog.onFieldChange}
            startOptions={dialog.startOptions}
            endOptions={dialog.endOptions}
            busy={dialog.busy}
            planOptions={planOptions}
            isLoadingSlots={dialog.isLoadingSlots}
            slotsError={dialog.slotsError}
            isSaving={dialog.isSaving}
            onConfirm={() => void dialog.confirm()}
          />
          <ShootStatusConfirmModal
            pending={statusChange.pending}
            onOpenChange={(open) => !open && statusChange.setPending(null)}
            isSaving={statusChange.isSaving}
            onConfirm={statusChange.confirm}
          />
        </>
      }
    >
      {error && bookings.length === 0 ? null : (
        <ShootBookingsTable
          title="Your shoots"
          description="Upcoming shoots first. Cancel any upcoming shoot to free the slot."
          bookings={filters.filtered}
          isLoading={isLoading}
          emptyMessage={
            bookings.length ? "No shoots match these filters." : "No shoots booked yet. Use Book a shoot to pick a slot."
          }
          onStatusChange={statusChange.setPending}
          filters={
            <TableFilters
              title="Shoot filters"
              activeCount={filters.status === "all" ? 0 : 1}
              search={
                <TableSearchInput
                  value={filters.searchQuery}
                  onChange={filters.setSearchQuery}
                  placeholder="Search plan or notes"
                  disabled={isLoading}
                />
              }
            >
              <ShootBookingStatusFilter
                value={filters.status}
                onChange={filters.setStatus}
                disabled={isLoading}
              />
            </TableFilters>
          }
        />
      )}
    </PageLayout>
  );
}
